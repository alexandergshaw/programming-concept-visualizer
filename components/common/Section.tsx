import { Typography } from "@mui/material";
import { Box } from "@mui/system";
import LinkIcon from "@mui/icons-material/Link";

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
                    <Box
                        component="a"
                        href={`#${encodeURIComponent(fragmentId)}`}
                        aria-label={`Link to ${props.title}`}
                        sx={{
                            display: 'inline-flex',
                            flexShrink: 0,
                            alignSelf: 'center',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minWidth: 28,
                            minHeight: 28,
                            borderRadius: 1,
                            color: 'var(--accent)',
                            '&:hover': { bgcolor: 'var(--accent-bg)' },
                            '&:focus-visible': { outline: '2px solid var(--accent)', outlineOffset: 2 },
                        }}
                    >
                        <LinkIcon fontSize="small" />
                    </Box>
                </Box>
            ) : <Typography variant="h5">{props.title}</Typography>}
            {props.subtitle && (
                <Typography sx={{ mb: 2 }}>
                    {props.subtitle}
                </Typography>
            )}
            <div className={props.className}>
                {props.children}
            </div>
        </Box>
    );
}
