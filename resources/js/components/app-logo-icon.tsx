import type { ImgHTMLAttributes } from 'react';

export default function AppLogoIcon({ className = '', ...props }: ImgHTMLAttributes<HTMLImageElement>) {
    return (
        <img
            src="/profsexecs-logo.png"
            alt="Profs & Execs"
            className={`h-12 w-auto object-contain ${className}`}
            {...props}
        />
    );
}