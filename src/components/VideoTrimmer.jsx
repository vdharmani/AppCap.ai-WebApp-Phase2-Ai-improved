import React from "react";

export function VideoTrimmer({ videoUrl, hook }) {
    const {
        videoRef, previewVideoRef, timelineRef,
        trimStart, trimEnd, videoDuration, thumbnails,
        currentTime, isLooping, setIsLooping,
        isVideoReady,
        handleLoadedMetadata, handleTimeUpdate,
        handlePlay, handlePause, handleSeeking,
        handleTimelineClick, startDrag,
        formatTime, formatTimeFromPercent,
    } = hook;

    return (
        <>
            {/* Hidden video for thumbnail generation */}
            <video
                ref={videoRef}
                src={videoUrl}
                style={{ display: 'none' }}
                onLoadedMetadata={handleLoadedMetadata}
            />

            {/* Preview player */}
            <div className="video_preview">
                <video
                    ref={previewVideoRef}
                    src={videoUrl}
                    controls
                    width="100%"
                    onTimeUpdate={handleTimeUpdate}
                    onPlay={handlePlay}
                    onPause={handlePause}
                    onSeeking={handleSeeking}
                    playsInline
                />
            </div>

            {/* Timeline */}
            <div className="trim_slider_container">
                <div
                    ref={timelineRef}
                    onClick={handleTimelineClick}
                    style={{
                        position: 'relative', height: '60px',
                        backgroundColor: '#f0f0f0', borderRadius: '8px',
                        margin: '0px 0 12px', cursor: 'pointer', overflow: 'hidden',
                        touchAction: 'none',
                    }}
                >
                    {/* Thumbnails */}
                    <div style={{ display: 'flex', height: '100%', position: 'absolute', inset: 0, zIndex: 1 }}>
                        {thumbnails.map((thumb, i) => (
                            <div key={i} style={{
                                flex: 1,
                                backgroundImage: `url(${thumb})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                borderRight: '1px solid rgba(255,255,255,0.3)'
                            }} />
                        ))}
                    </div>

                    {/* Dark overlays */}
                    <div style={{ position: 'absolute', left: 0, width: `${trimStart}%`, height: '100%', backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 2, pointerEvents: 'none' }} />
                    <div style={{ position: 'absolute', right: 0, width: `${100 - trimEnd}%`, height: '100%', backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 2, pointerEvents: 'none' }} />

                    {/* Selected area */}
                    <div
                        style={{ position: 'absolute', left: `${trimStart}%`, width: `${trimEnd - trimStart}%`, height: '100%', backgroundColor: '#0052ff0d', border: '2px solid #0052FF', zIndex: 3, cursor: 'grab' }}
                        onMouseDown={(e) => startDrag('selected-area', e)}
                        onTouchStart={(e) => startDrag('selected-area', e)}
                    />

                    {/* Playhead */}
                    {videoDuration > 0 && (
                        <div style={{ position: 'absolute', left: `${(currentTime / videoDuration) * 100}%`, width: '6px', height: '100%', backgroundColor: '#0052FF', zIndex: 4, pointerEvents: 'none' }}>
                            <div style={{ width: 12, height: 12, backgroundColor: '#0052FF', borderRadius: '50%', position: 'absolute', top: -6, left: -4.5 }} />
                            <div style={{ width: 12, height: 12, backgroundColor: '#0052FF', borderRadius: '50%', position: 'absolute', bottom: -6, left: -4.5 }} />
                        </div>
                    )}

                    {/* Start handle */}
                    <div style={{ position: 'absolute', left: `${trimStart}%`, width: 20, height: '100%', cursor: 'ew-resize', zIndex: 5, transform: 'translateX(-10px)' }} onMouseDown={(e) => startDrag('start', e)} onTouchStart={(e) => startDrag('start', e)}>
                        <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: 3, height: '100%', backgroundColor: '#0052FF' }} />
                    </div>

                    {/* End handle */}
                    <div style={{ position: 'absolute', left: `${trimEnd}%`, width: 20, height: '100%', cursor: 'ew-resize', zIndex: 5, transform: 'translateX(-10px)' }} onMouseDown={(e) => startDrag('end', e)} onTouchStart={(e) => startDrag('end', e)}>
                        <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: 6, height: '100%', backgroundColor: '#0052FF' }} />
                    </div>
                </div>

                {/* Time indicators */}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 500 }}>
                    <span style={{ color: '#4CAF50' }}>Start: {formatTimeFromPercent(trimStart)}</span>
                    <span style={{ color: '#0052FF' }}>End: {formatTimeFromPercent(trimEnd)}</span>
                    <span style={{ color: '#FF5722' }}>Duration: {formatTimeFromPercent(trimEnd - trimStart)}</span>
                </div>
            </div>
        </>
    );
}