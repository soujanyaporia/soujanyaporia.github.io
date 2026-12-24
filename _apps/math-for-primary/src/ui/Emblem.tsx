/** The sign of the site: a sun on the horizon, and the way ahead. */
export function Emblem({className='',happy=false}:{className?:string;happy?:boolean}){
 return <svg className={`emblem ${happy?'happy':''} ${className}`} viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="23" fill="#0e2238"/><circle cx="24" cy="21" r="8.500" fill="#ffd27a"/><path d="M1.500 27.500C9 24.500 16 24.500 24 27S39 30 46.500 27A23 23 0 0 1 1.500 27.500Z" fill="#2f86a6"/><path d="M4 35.500C12 32.500 19 33.500 26 35.500S38 37.500 44.500 34.500A23 23 0 0 1 4 35.500Z" fill="#1b5a7c"/><path d="M22 28.500L19 46.300A23 23 0 0 0 30 46.200L25.500 28.700Z" fill="#fff" opacity=".85"/></svg>;
}
