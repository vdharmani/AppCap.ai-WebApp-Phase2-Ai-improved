import React, { createContext, useState, useEffect } from "react";
import { eld } from "eld";
import { languageCountryMap } from "../utils/languageCountryMap";

export const TranslationContext = createContext();

export const TranslationProvider = ({ children }) => {
    const defaultTranslationData = {
        is_long_video: "no",     // yes / no   --->   default "no"
        media_type: "",          // video, image, music
        duration: 0,
        media_name: "",
        thumbnail_name: "",
        music_name: "",
        description: "",
        from_lang: "en",         // default language code
        to_lang_primary: "",
        to_lang_others: [],
        height: 0,
        width: 0,
        track_title: "",
        artist_name: "",
        spotify_url: "",
        apple_music_url: "",
        amazon_music_url: "",
        youtube_music_url: "",
        sound_cloud_url: "",
        external_url: "",
        primary_music_platform: 0,
        external_links: [],
    };

    useEffect(() => {
        try {
            eld.load();
        } catch (err) {
            console.error("ELD Load Error:", err);
        }
    }, []);

    const [translationData, setTranslationData] = useState(() => {
        try {
            const storedData = sessionStorage.getItem("translationData");
            return storedData ? JSON.parse(storedData) : defaultTranslationData;
        } catch (err) {
            console.error("Failed to parse translationData from localStorage:", err);
            return defaultTranslationData;
        }
    });

    useEffect(() => {
        try {
            sessionStorage.setItem("translationData", JSON.stringify(translationData));
        } catch (err) {
            console.error("Failed to save translationData to localStorage:", err);
        }
    }, [translationData]);

    const updateTranslationData = (updates) => {
        const autoUpdates = { ...updates };
        if (updates.description) {
            const text = updates.description.trim();
            if (text.length > 3) {
                try {
                    const result = eld.detect(text);
                    const detectedCode = result?.language;
                    console.log(`ELD detected language code: ${detectedCode} >>>>>>>>>>>>>> for text: "${text}"`);
                    if (detectedCode && languageCountryMap[detectedCode]) {
                        autoUpdates.from_lang = detectedCode;
                    } else {
                        autoUpdates.from_lang = "en";
                        console.warn(`Detected language "${detectedCode}" is not supported. Falling back to "en".`);
                    }
                } catch (err) {
                    console.error("Language detection failed:", err);
                    autoUpdates.from_lang = "en";
                }
            }
        }
        setTranslationData((prev) => ({ ...prev, ...autoUpdates }));
    };

    const resetTranslationData = () => {
        try {
            sessionStorage.removeItem("translationData");
            localStorage.removeItem("mode");
        } catch (err) {
            console.error("Failed to remove translationData from localStorage:", err);
        }
        setTranslationData(defaultTranslationData);
    };

    return (
        <TranslationContext.Provider
            value={{
                translationData,
                updateTranslationData,
                resetTranslationData,
            }}
        >
            {children}
        </TranslationContext.Provider>
    );
};