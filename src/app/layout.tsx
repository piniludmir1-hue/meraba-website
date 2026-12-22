import type {Metadata} from 'next'
import './globals.css'
const icon='/brand/opening/icon.png'
export const metadata:Metadata={title:'MERABA',icons:{icon,shortcut:icon,apple:icon},robots:{index:false,follow:false}}
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en"><body className="bg-white text-black">
  <a href="#content-start" className="skip-link">Skip to main content</a>
  <div className="min-h-screen flex flex-col">{children}</div>
 </body></html>
}
