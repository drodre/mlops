import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export function StudyMarkdown({ text }: { text: string }) {
  return <div className="study-markdown"><Markdown skipHtml disallowedElements={['img']} remarkPlugins={[remarkGfm]}>{text}</Markdown></div>;
}
