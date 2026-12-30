import {Link,useLocation} from 'react-router-dom'
export default function DemoNav(){
 const {pathname}=useLocation()
 if(pathname==='/login')return null
 return <nav className="fixed top-0 z-50 w-full navbar-apple">
 <div className="max-w-screen-xl flex flex-wrap items-center gap-3 mx-auto p-4 text-sm">
 <Link to="/" className="flex gap-2 items-center mr-auto"><img src="./akpsilogo.png" className="h-8" alt="AKPsi"/><span className="hidden md:inline text-lg">AKPsi Rush Application</span></Link>
 {['Dashboard','Voting','Sorting'].map(x=><Link className={pathname==='/'+x.toLowerCase()?'font-bold underline':''} key={x} to={'/'+x.toLowerCase()}>{x}</Link>)}
 <button onClick={()=>{if(confirm('Clear demo changes on this device?')){localStorage.removeItem('rush-preview-v2');location.hash='/';location.reload()}}}>Reset</button>
 </div></nav>
}
