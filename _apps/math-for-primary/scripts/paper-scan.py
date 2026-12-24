#!/usr/bin/env python3
"""Free, local scan of EVERY downloaded paper of one level (no model calls).

The 60-paper census gave names to question patterns. This gives each question region of all papers its closest
named pattern (TF-IDF cosine on number-masked text), then ranks the families that still lack a generator by how
often they really occur, and lists the regions that resemble nothing seen before so that somebody can read them.

  python3 -I scripts/paper-scan.py --level 4      (needs .generated/pattern-census-venv for scikit-learn)

Writes .generated/paper-scan/p<level>.json. The match is a text-similarity ESTIMATE, not a reviewed label.
"""
import argparse, importlib.util, json
from collections import Counter, defaultdict
from pathlib import Path

APP = Path(__file__).resolve().parents[1]


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


def main():
    import numpy as np
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.cluster import DBSCAN
    p = argparse.ArgumentParser(); p.add_argument('--level', type=int, required=True)
    p.add_argument('--near', type=float, default=0.45, help='similarity at which a region takes the nearest pattern')
    a = p.parse_args()
    census = module('census', APP / 'scripts/pattern-census.py')
    work = APP / f'.generated/census-build-p{a.level}'
    wl = json.load(open(work / 'worklist.json')); cdir = Path(wl['census'])
    load = lambda n: json.load(open(cdir / f'{n}.json'))
    regions = census.read_jsonl(cdir / 'regions.jsonl')
    by_line = {r['bankLine']: r for r in regions}
    lines = {(l['topic'], ' '.join(census.norm_pattern(l['pattern']))): l['id'] for l in load('lines')}
    line_pat = {i: pid for pid, t, g in census.pattern_list(load('grouping')) for i in g['ids']}
    pat_fam, fam_info = {}, {}
    for t, fs in load('families').items():
        for i, f in enumerate(fs):
            fam_info[f'{t}:F{i:03d}'] = {'topic': t, 'name': f['name'], 'method': f['method'], 'patterns': f['ids']}
            for pid in f['ids']:
                pat_fam[pid] = f'{t}:F{i:03d}'
    tagged = {}
    for t in census.read_jsonl(cdir / 'tags.jsonl'):
        qs = [q for q in t['questions'] if q['kind'] == 'question']
        pids = [line_pat.get(lines.get((q['topic'], ' '.join(census.norm_pattern(q['pattern']))))) for q in qs]
        if t['rep'] in by_line:
            tagged[t['rep']] = [x for x in pids if x]
    X = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, min_df=2, token_pattern=r'[a-z#$%]+').fit_transform(r['canon'] for r in regions)
    idx = {r['bankLine']: i for i, r in enumerate(regions)}
    known = [b for b, pids in tagged.items() if pids]
    K = X[[idx[b] for b in known]]
    best, sim = np.zeros(len(regions), int), np.zeros(len(regions))
    for s in range(0, len(regions), 1500):
        d = (X[s:s + 1500] @ K.T).toarray()
        best[s:s + 1500] = d.argmax(1); sim[s:s + 1500] = d.max(1)
    fam_count, fam_papers, pat_count, examples = Counter(), defaultdict(set), Counter(), defaultdict(list)
    unseen = []
    for i, r in enumerate(regions):
        own = tagged.get(r['bankLine'])
        if own is not None and not own:
            continue                      # read before and judged not to be a question
        pids = own or (tagged[known[best[i]]] if sim[i] >= a.near else None)
        if pids is None:
            unseen.append(i); continue
        for pid in dict.fromkeys(pids):
            f = pat_fam.get(pid)
            pat_count[pid] += 1
            if f:
                fam_count[f] += 1; fam_papers[f].add(r['paperId'])
                examples[pid].append((-(r['year'] or 0), abs(len(r['text']) - 350), r['bankLine']))
    # status of each family's generator job
    status, promoted = {}, {}
    for pk in (work / 'packets').glob('*/packet.json'):
        jid = json.load(open(pk))['jobId']; fid = pk.parent.name[::-1].replace('-', ':', 1)[::-1]
        cps = sorted((c for c in work.glob(f'jobs-*/{jid}/checkpoint.json')), key=lambda c: c.stat().st_mtime)
        status[fid] = json.load(open(cps[-1])).get('status') if cps else 'not-run'
        promoted[fid] = bool(cps) and (cps[-1].parent / 'promotion.json').exists()
    match = load('match')
    build = {i['familyId']: i for i in wl['build']}
    rows = []
    for f, item in build.items():
        gaps = [g for g in item['gapPatterns']]
        rows.append({'familyId': f, 'name': item['name'], 'method': item['method'], 'topic': item['topic'], 'jobStatus': status.get(f, 'no-packet'),
                     'gapQuestionsAllPapers': sum(pat_count[g['pid']] for g in gaps), 'papers': len(fam_papers[f]), 'figureEssential': item['figureEssential'],
                     'gapPatterns': [{**g, 'countAllPapers': pat_count[g['pid']], 'examples': [b for *_, b in sorted(examples[g['pid']])[:4]]}
                                     for g in sorted(gaps, key=lambda g: -pat_count[g['pid']])],
                     'coveredPatterns': item['coveredPatterns'], **({'skillPairs': item['skillPairs']} if 'skillPairs' in item else {})})
    rows.sort(key=lambda r: -r['gapQuestionsAllPapers'])
    # wording unlike anything read before: cluster it so repeated new kinds surface first
    U = X[unseen]; clusters = []
    if len(unseen):
        lab = DBSCAN(eps=0.5, min_samples=2, metric='cosine').fit_predict(U)
        groups = defaultdict(list)
        for k, l in enumerate(lab):
            groups[l if l >= 0 else f's{k}'].append(unseen[k])
        clusters = sorted(([regions[i]['bankLine'] for i in v] for v in groups.values()), key=lambda v: -len(v))
    done = {f for f in status if status[f] in ('checks-passed', 'reuse')}
    total = sum(pat_count.values()); gap_all = sum(r['gapQuestionsAllPapers'] for r in rows); gap_done = sum(r['gapQuestionsAllPapers'] for r in rows if r['familyId'] in done)
    out = {'level': a.level, 'papers': len({r['paperId'] for r in regions}), 'regions': len(regions), 'matched': int(total), 'unseenRegions': len(unseen),
           'coveredBefore': total - gap_all, 'coveredByBuiltFamilies': gap_done, 'stillMissing': gap_all - gap_done, 'families': rows, 'unseenClusters': clusters}
    d = APP / '.generated/paper-scan'; d.mkdir(parents=True, exist_ok=True)
    census.dump(d / f'p{a.level}.json', out)
    left = [r for r in rows if r['familyId'] not in done]; cum, cuts = 0, {}
    for k, r in enumerate(left, 1):
        cum += r['gapQuestionsAllPapers']
        for q in (50, 80, 90):
            if q not in cuts and cum >= q / 100 * (gap_all - gap_done): cuts[q] = k
    print(f"P{a.level}: {out['papers']} papers, {len(regions)} questions regions, matched {total}, unlike anything read {len(unseen)} "
          f"({sum(len(c) > 1 for c in clusters)} repeated kinds) | covered {total - gap_all + gap_done} ({(total - gap_all + gap_done) / total:.0%}), missing {gap_all - gap_done} "
          f"in {len(left)} families; 50/80/90% of missing = {cuts}")


if __name__ == '__main__':
    main()
