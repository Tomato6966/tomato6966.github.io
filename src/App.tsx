import { useEffect, useState } from "react";

import Ecosystem from "./components/Ecosystem";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import Live from "./components/Live";
import Music from "./components/Music";
import Nav from "./components/Nav";
import Numbers from "./components/Numbers";
import Palette from "./components/Palette";
import Projects from "./components/Projects";
import RepoMap from "./components/RepoMap";
import Backdrop from "./shared/Backdrop";
import Band from "./shared/Band";

export default function App() {
    const [search, setSearch] = useState(false);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setSearch((open) => !open);
            }
        };
        window.addEventListener("keydown", onKey);
        // The page renders after load, so a shared #link has to be followed by hand.
        if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    return (
        <>
            <Backdrop />
            <Nav onSearch={() => setSearch(true)} />
            <main className="frame mt-6">
                <Hero />
                <div className="sec !pb-0">
                    <Band variant="flow" />
                </div>
                <Live />
                <Music />
                <Ecosystem />
                <div className="sec !pb-0">
                    <Band variant="scatter" />
                </div>
                <Projects />
                <Numbers />
                <RepoMap />
            </main>
            <Footer />
            <Palette open={search} onClose={() => setSearch(false)} />
        </>
    );
}
