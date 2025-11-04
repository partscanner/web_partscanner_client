import React, { useState, useRef, useEffect } from 'react';
import { Globe, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Language {
    code: 'he' | 'en';
    name: string;
    nativeName: string;
    dir: 'rtl' | 'ltr';
}

const LANGUAGES: Language[] = [
    { code: 'he', name: 'Hebrew', nativeName: 'עברית', dir: 'rtl' },
    { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
];

const STORAGE_KEY = 'app.lang';

export function LanguageSwitcher() {
    const { i18n } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    const currentLanguage = LANGUAGES.find(lang => lang.code === i18n.language) || LANGUAGES[0];

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                buttonRef.current &&
                !dropdownRef.current.contains(event.target as Node) &&
                !buttonRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [isOpen]);

    // Close dropdown on Esc key
    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && isOpen) {
                setIsOpen(false);
                buttonRef.current?.focus();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            return () => document.removeEventListener('keydown', handleEscape);
        }
    }, [isOpen]);

    const handleLanguageChange = (language: Language) => {
        // Update i18n language
        i18n.changeLanguage(language.code);

        // Update document lang attribute
        document.documentElement.lang = language.code;

        // Update document dir attribute
        document.documentElement.dir = language.dir;

        // Persist choice in localStorage
        localStorage.setItem(STORAGE_KEY, language.code);

        // Close dropdown
        setIsOpen(false);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>, language: Language) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleLanguageChange(language);
        } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            const nextElement = (event.currentTarget.nextElementSibling as HTMLDivElement);
            nextElement?.focus();
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            const prevElement = (event.currentTarget.previousElementSibling as HTMLDivElement);
            prevElement?.focus();
        }
    };

    return (
        <div className="relative">
            {/* Language button */}
            <button
                ref={buttonRef}
                onClick={() => setIsOpen(!isOpen)}
                className="
                    p-2
                    rounded-lg
                    text-gray-600 hover:text-gray-900
                    dark:text-gray-400 dark:hover:text-gray-100
                    hover:bg-gray-100 dark:hover:bg-gray-800
                    transition-colors
                    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                "
                aria-label="Change language"
                aria-expanded={isOpen}
                aria-haspopup="true"
            >
                <Globe className="w-5 h-5" />
            </button>

            {/* Dropdown menu */}
            {isOpen && (
                <div
                    ref={dropdownRef}
                    className="
                        absolute top-full mt-2
                        end-0
                        min-w-[180px]
                        bg-white dark:bg-gray-800
                        rounded-lg
                        shadow-lg
                        border border-gray-200 dark:border-gray-700
                        py-2
                        z-50
                    "
                    role="menu"
                    aria-orientation="vertical"
                >
                    {LANGUAGES.map((language, index) => (
                        <div
                            key={language.code}
                            role="menuitem"
                            tabIndex={0}
                            onClick={() => handleLanguageChange(language)}
                            onKeyDown={(e) => handleKeyDown(e, language)}
                            className="
                                flex items-center justify-between
                                px-4 py-2.5
                                text-sm
                                text-gray-700 dark:text-gray-300
                                hover:bg-gray-100 dark:hover:bg-gray-700
                                cursor-pointer
                                transition-colors
                                focus:outline-none focus:bg-gray-100 dark:focus:bg-gray-700
                            "
                            ref={(el) => {
                                if (el && index === 0 && isOpen) {
                                    // Auto-focus first item when dropdown opens
                                    setTimeout(() => el.focus(), 0);
                                }
                            }}
                        >
                            <span className="font-medium">{language.nativeName}</span>
                            {currentLanguage.code === language.code && (
                                <Check className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

