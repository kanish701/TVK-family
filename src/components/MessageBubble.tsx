import { Bot, User } from 'lucide-react';
import { ReactNode } from 'react';

interface MessageBubbleProps {
  type: 'bot' | 'user';
  children: ReactNode;
  showAvatar?: boolean;
}

export function MessageBubble({ type, children, showAvatar = true }: MessageBubbleProps) {
  const isBot = type === 'bot';

  return (
    <div
      className={`flex gap-2 mb-4 animate-fadeIn ${
        isBot ? 'justify-start' : 'justify-end'
      }`}
    >
      {isBot && showAvatar && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-600 flex items-center justify-center">
          <Bot className="w-5 h-5 text-white" />
        </div>
      )}

      {isBot && !showAvatar && <div className="w-8" />}

      <div
        className={`max-w-[75%] rounded-2xl px-4 py-3 ${
          isBot
            ? 'bg-white text-gray-800 rounded-tl-none shadow-sm'
            : 'bg-red-600 text-white rounded-tr-none'
        }`}
      >
        {children}
      </div>

      {!isBot && showAvatar && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
          <User className="w-5 h-5 text-white" />
        </div>
      )}
    </div>
  );
}
