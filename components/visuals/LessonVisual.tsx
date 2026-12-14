import { conceptIndex } from '../landing/conceptIndex';
import CodeLab from './CodeLab';
import { DatabaseLab, SqlLab } from './DataLab';
import PreviewLab from './PreviewLab';
import { PlanLab, TestLab } from './ProcessLab';
import SecurityLab from './SecurityLab';

export default function LessonVisual({ topic, concept }: { topic: string; concept: string }) {
  const entry = conceptIndex.find(
    (x) => x.topicId === topic && x.value.toLowerCase() === concept.toLowerCase(),
  );
  if (!entry) return null;
  const id = entry.value.toLowerCase(),
    title = entry.label;
  switch (topic) {
    case 'sql':
      return <SqlLab id={id} title={title} />;
    case 'databases':
      return <DatabaseLab id={id} title={title} />;
    case 'react':
      return <PreviewLab id={id} title={title} />;
    case 'website-management':
      return <PreviewLab id={id === 'introduction' ? topic + '/' + id : id} title={title} />;
    case 'project-management':
      return <PlanLab id={id} title={title} />;
    case 'software-testing':
      return <TestLab id={id} title={title} />;
    case 'cybersecurity':
      return <SecurityLab id={id} title={title} />;
    case 'javascript':
      if (id.startsWith('jquery') || id.startsWith('event')) return <PreviewLab id={id} title={title} />;
      return <CodeLab id={id} title={title} js />;
    case 'php':
    case 'typescript':
    case 'python':
    case 'programming-basics':
      return <CodeLab id={id} title={title} js={false} />;
    default:
      return null;
  }
}
