export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen relative flex items-center justify-center p-4"
         style={{backgroundImage:"url('/images/kesari-bg.jpg')",backgroundSize:'cover',backgroundPosition:'center',backgroundAttachment:'fixed'}}>
      <div className="absolute inset-0 bg-white/75 backdrop-blur-sm"/>
      <div className="relative w-full max-w-md">{children}</div>
    </div>
  )
}
