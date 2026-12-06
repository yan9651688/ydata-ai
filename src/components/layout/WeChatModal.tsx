import { useEffect } from 'react'
import { ExternalLink, Github, MessageCircle, X } from 'lucide-react'
import {
  AUTHOR_GITHUB_HANDLE,
  AUTHOR_GITHUB_URL,
  AUTHOR_NAME,
  AUTHOR_WECHAT_QR,
  PROJECT_REPO_URL,
} from '../../data/pstackData'

interface WeChatModalProps {
  open: boolean
  onClose: () => void
}

/**
 * 微信交流二维码高清弹窗（Modernize 柔和圆角卡片风格）
 */
export function WeChatModal({ open, onClose }: WeChatModalProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#2A3547]/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-[380px] bg-white rounded-2xl shadow-2xl border border-[#EAEFF4] overflow-hidden animate-fade-up">
        {/* 顶部柔光标题栏 */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#ECF2FF] to-[#E6FFFA] border-b border-[#EAEFF4] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#07C160] text-white flex items-center justify-center shadow-xs">
              <MessageCircle className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-[15px] font-bold text-[#2A3547] leading-tight">
                添加作者微信 · {AUTHOR_NAME}
              </h3>
              <p className="text-[11.5px] text-[#5A6A85]">YDATA AI · 交流 AI 编程、Skill 与催更新专题</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="p-1.5 rounded-lg text-[#5A6A85] hover:bg-white/80 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 二维码画框 */}
        <div className="p-5 flex flex-col items-center">
          <div className="w-full rounded-xl border border-[#EAEFF4] bg-white p-2 shadow-xs">
            <img
              src={AUTHOR_WECHAT_QR}
              alt={`${AUTHOR_NAME} 的微信二维码`}
              className="w-full h-auto rounded-lg block"
            />
          </div>

          {/* GitHub 快捷外链 */}
          <div className="w-full grid grid-cols-2 gap-2.5 mt-4">
            <a
              href={AUTHOR_GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[8px] bg-[#2A3547] hover:bg-[#1E293B] text-white text-[12.5px] font-semibold transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              @{AUTHOR_GITHUB_HANDLE}
            </a>
            <a
              href={PROJECT_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[8px] bg-[#ECF2FF] hover:bg-[#dce7ff] text-[#5D87FF] text-[12.5px] font-semibold transition-colors"
            >
              本项目仓库
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
