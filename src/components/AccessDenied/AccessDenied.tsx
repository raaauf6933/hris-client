import { ShieldX } from 'lucide-react'

interface AccessDeniedProps {
  module?: string
  message?: string
}

export default function AccessDenied({
  module = 'this page',
  message = 'You do not have permission to access this module. Contact your administrator if you believe this is an error.',
}: AccessDeniedProps) {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="text-center max-w-sm">
        <div className="w-16 h-16 rounded-full bg-[#fff2f0] flex items-center justify-center mx-auto mb-4">
          <ShieldX size={28} className="text-[#ff4d4f]" />
        </div>
        <h2 className="text-base font-semibold text-[#262626] mb-1">Access Denied</h2>
        <p className="text-[13px] text-[#8c8c8c] mb-6">{message}</p>
        <p className="text-[12px] text-[#bfbfbf]">Module: <span className="text-[#8c8c8c] font-medium">{module}</span></p>
      </div>
    </div>
  )
}
