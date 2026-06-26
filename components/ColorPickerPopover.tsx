"use client";

import {
  Button as AriaButton,
  ColorArea,
  ColorField,
  ColorPicker,
  ColorSlider,
  ColorThumb,
  Dialog,
  DialogTrigger,
  Input as AriaInput,
  Label as AriaLabel,
  Popover,
  SliderTrack,
  parseColor,
} from "react-aria-components";
import { X } from "lucide-react";

interface Props {
  hex: string;
  onChange: (hex: string) => void;
  onRemove?: () => void;
  canRemove?: boolean;
}

export default function ColorPickerPopover({ hex, onChange, onRemove, canRemove }: Props) {
  return (
    <div className="relative group flex items-center">
      <ColorPicker
        value={parseColor(hex)}
        onChange={(c) => onChange(c.toString("hex"))}
      >
        <DialogTrigger>
          <AriaButton
            className="w-8 h-8 rounded-md shadow-[0_0_0_2px_rgba(255,255,255,0.10)] hover:shadow-[0_0_0_2px_rgba(255,255,255,0.40)] transition-[transform,box-shadow] duration-150 ease-out hover:scale-105 pressed:scale-[0.96] cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/30"
            style={{ backgroundColor: hex }}
            aria-label={`Pick color ${hex}`}
          />
          <Popover
            placement="top"
            offset={12}
            className="z-50 outline-none entering:animate-in entering:fade-in entering:zoom-in-95 exiting:animate-out exiting:fade-out exiting:zoom-out-95 duration-150"
          >
            <Dialog className="outline-none">
              <div className="font-sans bg-zinc-900 rounded-3xl p-3 space-y-3 shadow-[0_0_0_1px_rgba(255,255,255,0.10),0_20px_60px_rgba(0,0,0,0.6)] w-52">
                {/* Saturation / brightness square */}
                <ColorArea
                  colorSpace="hsb"
                  xChannel="saturation"
                  yChannel="brightness"
                  className="w-full aspect-square rounded-xl overflow-hidden"
                >
                  <ColorThumb className="absolute w-[18px] h-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_1px_6px_rgba(0,0,0,0.6)]" />
                </ColorArea>

                {/* Hue slider — no overflow-hidden so thumb isn't clipped */}
                <ColorSlider colorSpace="hsb" channel="hue" className="flex flex-col justify-center" style={{ height: 20 }}>
                  <SliderTrack className="relative h-3 w-full rounded-full">
                    <ColorThumb className="absolute w-[18px] h-[18px] top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_1px_6px_rgba(0,0,0,0.6)]" />
                  </SliderTrack>
                </ColorSlider>

                {/* Hex input */}
                <ColorField className="flex items-center gap-2">
                  <AriaLabel className="text-[10px] font-medium text-zinc-500 w-7 shrink-0 uppercase tracking-widest">
                    Hex
                  </AriaLabel>
                  <AriaInput className="flex-1 bg-zinc-800 text-white text-xs px-2 py-1.5 rounded-lg font-sans uppercase tracking-wider outline-none focus:ring-1 focus:ring-white/20 border-0 min-w-0 caret-white" />
                </ColorField>
              </div>
            </Dialog>
          </Popover>
        </DialogTrigger>
      </ColorPicker>

      {/* Remove button */}
      {canRemove && (
        <button
          onClick={onRemove}
          className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-zinc-800 shadow-[0_0_0_1px_rgba(255,255,255,0.12)] text-zinc-400 hover:text-white hover:bg-zinc-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-[opacity,transform] duration-150 active:scale-[0.96] p-[3px]"
          aria-label="Remove"
        >
          <X className="w-full h-full" />
        </button>
      )}
    </div>
  );
}
