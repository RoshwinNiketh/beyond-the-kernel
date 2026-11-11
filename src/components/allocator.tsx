"use client";
import { useState } from "react";
import { allocateFrames, RESERVED_FRAMES } from "@/lib/allocation";

export function Allocator() {
  const [mode, setMode] = useState<"contiguous" | "paging">("contiguous");
  const [size, setSize] = useState(5);
  const [allocated, setAllocated] = useState<number[]>([]);
  const [message, setMessage] = useState(
    "12 frames are free. Can a process use them?",
  );
  const [failed, setFailed] = useState(false);
  function allocate() {
    const frames = allocateFrames(size, mode);
    setAllocated(frames ?? []);
    setFailed(!frames);
    setMessage(
      frames
        ? `${size} ${size === 1 ? "page allocated" : "pages allocated"} to frames ${frames.join(", ")}.`
        : `12 frames are free, but no free run is that long. Try paging.`,
    );
  }
  function changeMode(value: "contiguous" | "paging") {
    setMode(value);
    setAllocated([]);
    setFailed(false);
    setMessage(
      value === "paging"
        ? "Paging can use free frames wherever they are. Try allocating again."
        : "Contiguous allocation needs one uninterrupted run of free frames.",
    );
  }
  return (
    <div className="allocator" data-ui>
      <div className="allocator-top">
        <span>Physical memory</span>
        <span>16 frames</span>
      </div>
      <div className="memory-grid" aria-label="Sixteen physical memory frames">
        {Array.from({ length: 16 }, (_, i) => (
          <div
            key={i}
            className={`memory-frame ${RESERVED_FRAMES.includes(i) ? "reserved" : allocated.includes(i) ? "allocated" : "free"}`}
            aria-label={`Frame ${i}: ${RESERVED_FRAMES.includes(i) ? "occupied by another process" : allocated.includes(i) ? "allocated" : "free"}`}
          >
            <span>{i}</span>
            <strong>
              {RESERVED_FRAMES.includes(i)
                ? "In use"
                : allocated.includes(i)
                  ? `Page ${allocated.indexOf(i) + 1}`
                  : "Free"}
            </strong>
          </div>
        ))}
      </div>
      <div className="memory-legend">
        <span>
          <i className="legend-free" />
          Free
        </span>
        <span>
          <i className="legend-reserved" />
          In use
        </span>
        <span>
          <i className="legend-allocated" />
          Your process
        </span>
      </div>
      <div className="allocator-controls">
        <div
          role="group"
          aria-label="Allocation strategy"
          className="mode-switch"
        >
          <button
            type="button"
            aria-pressed={mode === "contiguous"}
            onClick={() => changeMode("contiguous")}
          >
            Contiguous
          </button>
          <button
            type="button"
            aria-pressed={mode === "paging"}
            onClick={() => changeMode("paging")}
          >
            Paging
          </button>
        </div>
        <label className="process-size" htmlFor="process-size">
          Process size{" "}
          <output htmlFor="process-size">
            {size} {size === 1 ? "page" : "pages"}
          </output>
          <input
            id="process-size"
            type="range"
            min={1}
            max={5}
            value={size}
            aria-valuetext={`${size} ${size === 1 ? "page" : "pages"}`}
            onChange={(e) => {
              setSize(Number(e.target.value));
              setAllocated([]);
              setFailed(false);
              setMessage(
                "Process size changed. Allocate memory to see where it fits.",
              );
            }}
          />
        </label>
        <button type="button" className="button" onClick={allocate}>
          Allocate memory
        </button>
      </div>
      <p
        className={`allocator-message ${failed ? "allocation-failed" : ""}`}
        role="status"
      >
        {message}
      </p>
    </div>
  );
}
