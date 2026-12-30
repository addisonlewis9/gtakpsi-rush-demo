import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {resolve} from 'node:path'
export default defineConfig({
 plugins:[react(),{name:'demo-only',enforce:'pre',transform(code,id){
   if(id.endsWith('/Home.jsx'))return code.replace('Brother Login','Explore Demo').replace('/akpsilogo.png','./akpsilogo.png')
   if(id.endsWith('/LoginView.tsx'))return code.replace('Sign in to your account','Demo account · No password needed').replace(/<Link to="\/forgot-password">[\s\S]*?<\/Link>/,'').replace('/create-account','/register').replace('Create Account','Try Registration')
 }}],
 resolve:{alias:[{find:/^.*\/components\/Navbar$/,replacement:resolve('src/DemoNav.jsx')}]},
 publicDir:false,base:'./',build:{outDir:'dist-demo',rollupOptions:{input:'demo.html'}}
})
