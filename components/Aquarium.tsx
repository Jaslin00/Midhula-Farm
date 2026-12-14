"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Play, Pause } from "lucide-react";
import { useCopy } from "./Shop";
import { BubblesCanvas } from "./ui/BubblesCanvas";

export default function Aquarium() {
  const c = useCopy();
  function videoVisible(v: HTMLVideoElement | null) {
    if (v) v.dataset.ready = "true";
  }
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, pause] = useState(true);
  const [failed, fail] = useState(false);
  useEffect(() => {
    const video = ref.current!;
    const hero = video.closest("section")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(max-width: 760px)");
    const connection = (
      navigator as Navigator & {
        connection?: EventTarget & { saveData: boolean };
      }
    ).connection;
    let visible = false,
      manual = false,
      userPlay = false,
      ready = false;
    let timer = 0;
    const release = () => {
      ready = true;
      update();
    };
    const schedule = () => {
      timer = window.setTimeout(release, 450);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    function update() {
      const disabled = motion.matches || connection?.saveData;
      if (disabled && !userPlay) {
        video.pause();
        delete video.dataset.ready;
        if (video.hasAttribute("src")) {
          video.removeAttribute("src");
          video.load();
        }
        pause(true);
        return;
      }
      if (!visible || document.hidden || manual || (!ready && !userPlay)) {
        video.pause();
        return;
      }
      start();
    }
    function start() {
      if (!video.hasAttribute("src"))
        video.src = compact.matches
          ? "/assets/hero/tank-small.mp4"
          : "/assets/hero/tank.mp4";
      video.muted = true;
      video.play().catch(() => pause(true));
    }
    function preference() {
      userPlay = false;
      update();
    }
    function toggle() {
      if (video.paused) {
        userPlay = true;
        manual = false;
        start();
      } else {
        userPlay = false;
        manual = true;
        video.pause();
      }
    }
    const button = hero.querySelector<HTMLButtonElement>(".motionToggle")!;
    button.addEventListener("click", toggle);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    io.observe(hero);
    motion.addEventListener("change", preference);
    connection?.addEventListener("change", preference);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", schedule);
      io.disconnect();
      button.removeEventListener("click", toggle);
      motion.removeEventListener("change", preference);
      connection?.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return (
    <>
      <div className="scene panoramic" aria-hidden="true">
        <picture>
          <source media="(max-width:760px)" srcSet="/assets/hero/mobile.webp" />
          <Image
            alt=""
            unoptimized
            fill
            loading="eager"
            fetchPriority="high"
            src="/assets/hero/aquarium.webp"
          />
        </picture>
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="none"
          onPlaying={() => {
            videoVisible(ref.current);
            pause(false);
          }}
          onPause={() => pause(true)}
          onError={() => {
            if (!ref.current?.hasAttribute("src")) return;
            if (ref.current) delete ref.current.dataset.ready;
            fail(true);
            pause(true);
          }}
        />
      </div>
      <BubblesCanvas />
      <button
        className="motionToggle"
        data-paused={paused}
        hidden={failed}
        aria-label={
          paused
            ? c("Play aquarium", "വീഡിയോ പ്ലേ ചെയ്യൂ")
            : c("Pause aquarium", "വീഡിയോ നിർത്തൂ")
        }
      >
        {paused ? <Play size={16} /> : <Pause size={16} />}
      </button>
    </>
  );
}
