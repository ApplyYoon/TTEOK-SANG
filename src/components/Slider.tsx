'use client';

import React, { InputHTMLAttributes } from 'react';

interface SliderProps extends InputHTMLAttributes<HTMLInputElement> {
    value: number;
    min?: number;
    max?: number;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function Slider({ value, min = 0, max = 100, onChange, ...props }: SliderProps) {
    // Calculate percentage for background gradient
    const percentage = ((value - min) / (max - min)) * 100;

    return (
        <div style={{ width: '100%', padding: '10px 0' }}>
            <style jsx>{`
        input[type=range] {
          -webkit-appearance: none;
          width: 100%;
          background: transparent;
        }
        input[type=range]:focus {
          outline: none;
        }
        /* Track */
        input[type=range]::-webkit-slider-runnable-track {
          width: 100%;
          height: 6px;
          cursor: pointer;
          background: linear-gradient(to right, var(--color-accent) 0%, var(--color-accent) ${percentage}%, #2d3142 ${percentage}%, #2d3142 100%);
          border-radius: 3px;
        }
        /* Thumb */
        input[type=range]::-webkit-slider-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #fff;
          border: 2px solid var(--color-accent);
          cursor: pointer;
          -webkit-appearance: none;
          margin-top: -8px; /* Centers thumb on track */
          box-shadow: 0 0 10px rgba(0, 217, 255, 0.5);
        }
      `}</style>
            <input
                type="range"
                min={min}
                max={max}
                value={value}
                onChange={onChange}
                {...props}
            />
        </div>
    );
}
