/** Title on the left, what it is about on the right, a hairline between them. */
export default function Heading({ eyebrow, title, children, action }: { eyebrow: string; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
    return (
        <div className={`grid border-b border-edge ${children || action ? "lg:grid-cols-2" : ""}`}>
            <div className="pad py-8 sm:py-10">
                <p className="eyebrow">{eyebrow}</p>
                <h2 className="title">{title}</h2>
            </div>
            {(children || action) && (
                <div className="pad flex flex-col items-start justify-center gap-4 pb-8 lg:border-l lg:border-edge lg:py-10">
                    {children && <p className="max-w-md text-lg text-mute">{children}</p>}
                    {action}
                </div>
            )}
        </div>
    );
}
