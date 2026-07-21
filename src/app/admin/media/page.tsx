export const dynamic = 'force-dynamic'
import AdminTopbar from '@/components/admin/AdminTopbar'
export default function MediaPage() {
  return (
    <>
      <AdminTopbar title="Media Library" subtitle="Upload and manage images"/>
      <div className="p-7">
        <div className="bg-white rounded-xl border border-[#E8E0D5] p-12 text-center">
          <p className="text-5xl mb-4">🖼️</p>
          <p className="text-gray-700 font-bold text-lg mb-2">Media Library</p>
          <p className="text-sm text-gray-500 max-w-md mx-auto">
            Image URLs का उपयोग करें posts में। Cloud storage के लिए Cloudinary या AWS S3 configure करें और <code className="bg-gray-100 px-1 rounded">UPLOADTHING_SECRET</code> env variable add करें।
          </p>
        </div>
      </div>
    </>
  )
}
