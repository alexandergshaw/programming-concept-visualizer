import React, { ReactNode, ReactElement, type CSSProperties } from 'react';
import Section, { sectionId, type SectionProps } from './Section';

interface TableOfContentsProps {
    children: ReactNode;
    scrollOffset?: number;
    numbered?: boolean;
}

interface SectionItem {
    title: string;
    id: string;
    element: ReactElement;
    children: SectionItem[];
}

type SectionHeadingProps = Pick<SectionProps, 'title' | 'fragmentId' | 'children'>;

const extractSections = (nodes: ReactNode): SectionItem[] =>
    React.Children.toArray(nodes)
        .filter(
            (child): child is ReactElement<SectionHeadingProps> =>
                React.isValidElement(child) && typeof (child.props as SectionHeadingProps).title === 'string'
        )
        .map((child): SectionItem => ({
            title: child.props.title,
            id: child.props.fragmentId ?? sectionId(child.props.title),
            element: child,
            children: extractSections(child.props.children),
        }));

const TableOfContents: React.FC<TableOfContentsProps> = ({
    children,
    scrollOffset,
    numbered,
}: TableOfContentsProps): ReactElement => {
    const sections = extractSections(children);

    const getListStyleType = (level: number): string => {
        if (!numbered) return 'none';
        if (level === 0) return 'decimal';
        if (level === 1) return 'lower-alpha';
        // For level 2 and deeper, use roman numerals
        return 'lower-roman';
    };

    const renderToc = (sections: SectionItem[], level = 0): ReactElement => (
        <ol
            style={{
                padding: 0,
                margin: 0,
                listStyleType: getListStyleType(level),
                // Increase left margin for all levels to move ToC further right
                marginLeft: `${40 + level * 24}px`,
            }}
        >
            {sections.map(({ title, id, children }) => (
                <li key={id} style={{ marginBottom: 8 }}>
                    <a
                        href={`#${encodeURIComponent(id)}`}
                        style={{ textDecoration: 'none', color: 'var(--accent)' }}
                    >
                        {title}
                    </a>
                    {children.length > 0 && renderToc(children, level + 1)}
                </li>
            ))}
        </ol>
    );

    return (
        <Section title="Table of Contents" subtitle="Click on a section to jump to it:">
            {renderToc(sections)}
            <div style={{ marginTop: 20, '--topic-section-offset': scrollOffset === undefined ? undefined : `${scrollOffset}px` } as CSSProperties}>
                {sections.map(({ id, element }) => (
                    <div key={id} id={element.type === Section ? undefined : id} className="topic-section-anchor">
                        {element}
                    </div>
                ))}
            </div>
        </Section>
    );
};

export default TableOfContents;
