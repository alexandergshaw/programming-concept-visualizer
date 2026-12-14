import { LinkedReading } from "../instruction/Reading";
import { Typography } from "@mui/material";
import { Box } from "@mui/system";

export interface SectionProps {
    title: string
    fragmentId?: string
    subtitle?: string
    className?: string
    children?: React.ReactNode
}

export function sectionId(title: string) {
    return title.replace(/\s+/g, '-').toLowerCase();
}

export default function Section(props: SectionProps) {
    const titleId = sectionId(props.title);
    const fragmentId = props.fragmentId;

    return (
        <Box
            sx={{ mt: 4 }}
            id={fragmentId === titleId ? undefined : titleId}
            className="topic-section-anchor"
        >
            {fragmentId ? (
                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
                    <Typography
                        variant="h5"
                        id={fragmentId}
                        tabIndex={-1}
                        className="topic-section-anchor"
                    >
                        {props.title}
                    </Typography>
                    <a
                        className="lesson-permalink"
                        href={`#${encodeURIComponent(fragmentId)}`}
                        aria-label={`Link to ${props.title}`}
                        title={`Link to ${props.title}`}
                    />
                </Box>
            ) : <Typography variant="h5" data-section-title>{props.title}</Typography>}
            {props.subtitle && (
                <Typography sx={{ mb: 2 }}>
                    {props.subtitle}
                </Typography>
            )}
            <div className={props.className}>
                {(fragmentId === "interactive-example" || fragmentId === "try-it-yourself") && <LinkedReading />}
                {props.children}
            </div>
        </Box>
    );
}
