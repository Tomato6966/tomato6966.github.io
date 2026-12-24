import { links } from "../content";
import { github } from "../data/github";
import Socials from "../shared/Socials";

export default function Footer() {
    return (
        <footer className="frame pb-10">
            <div className="sec pad py-14 text-center sm:py-20">
                <h2 className="title !mt-0">
                    Got something worth <span className="gradient-text">building?</span>
                </h2>
                <p className="mx-auto mt-3 max-w-md text-mute">Fullstack, cloud, LLM integration or a bot with real traffic. Say hi.</p>
                <Socials labels className="mt-7 justify-center" />
            </div>
            <div className="sec pad !pb-0 flex flex-wrap justify-between gap-2 pt-6 text-xs text-mute">
                <span>© {github.syncedAt.slice(0, 4)} Chrissy · chrissy.mivator.com</span>
                <a className="underline underline-offset-4 hover:text-fg" href={links.source}>
                    Source of this page
                </a>
            </div>
        </footer>
    );
}
