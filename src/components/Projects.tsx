import { projects, shot, skills } from "../content";
import { repo } from "../data/github";
import Icon from "../shared/Icons";
import Heading from "./Heading";

export default function Projects() {
    return (
        <>
            <section id="projects" className="sec">
                <Heading eyebrow="Side projects" title="Small tools, all live">
                    Open one and use it, or read how it works.
                </Heading>
                <ul className="pad grid grid-cols-1 gap-5 pt-8 sm:grid-cols-2 lg:grid-cols-3">
                    {projects.map((p) => {
                        const stars = repo(p.repo)?.stars;
                        return (
                            <li key={p.name} className="card lift reveal group flex flex-col overflow-hidden">
                                <a href={p.live} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true" className="block overflow-hidden">
                                    <img src={shot(p.shot)} alt="" loading="lazy" decoding="async" className="aspect-video w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
                                </a>
                                <div className="flex flex-1 flex-col p-5">
                                    <h3 className="flex items-center gap-2 font-bold">
                                        <Icon name={p.icon} className="shrink-0 text-accent" /> {p.name}
                                    </h3>
                                    <p className="mt-2 text-sm text-mute">{p.blurb}</p>
                                    <div className="mt-auto flex items-center gap-2 pt-4">
                                        <a href={p.live} target="_blank" rel="noreferrer" className="btn btn-primary !py-1.5 !text-xs">
                                            Open <Icon name="out" />
                                        </a>
                                        <a href={`https://github.com/Tomato6966/${p.repo}`} target="_blank" rel="noreferrer" className="btn btn-ghost !py-1.5 !text-xs">
                                            <Icon name="github" /> Source
                                        </a>
                                        {!!stars && (
                                            <span className="ml-auto flex items-center gap-1 font-mono text-xs text-mute">
                                                <Icon name="star" /> {stars}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </section>
            <section className="sec !pb-0">
                <Heading eyebrow="What I do" title="From the first commit to production" />
                <ul className="cells grid grid-cols-1 !border-0 sm:grid-cols-2 lg:grid-cols-4">
                    {skills.map((s) => (
                        <li key={s.title} className="pad py-7">
                            <Icon name={s.icon} className="text-3xl text-accent" />
                            <h3 className="mt-4 font-bold">{s.title}</h3>
                            <p className="mt-2 text-sm text-mute">{s.text}</p>
                        </li>
                    ))}
                </ul>
            </section>
        </>
    );
}
