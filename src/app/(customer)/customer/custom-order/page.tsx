'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileCheck2,
  AlertCircle,
  Loader2,
  ArrowRight,
  Palette,
  RulerHorizontal,
  Grid2x2,
  CylinderRoll,
  WindingGauge,
  FileText,
} from '@/components/icons';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast-provider';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { submitCustomOrderAction } from '@/features/cart/actions';

export default function CustomOrderPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Form states
  const [paperType, setPaperType] = useState('');
  const [paperColor, setPaperColor] = useState('');
  const [labelSize, setLabelSize] = useState('');
  const [ups, setUps] = useState('');
  const [coreSize, setCoreSize] = useState('');
  const [windingType, setWindingType] = useState('out');
  const [labelsPerRoll, setLabelsPerRoll] = useState('');
  const [rollsPerBox, setRollsPerBox] = useState('');
  const [boxesRequired, setBoxesRequired] = useState('1');
  const [notes, setNotes] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const toast = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Basic Validation
    if (
      !paperType.trim() ||
      !paperColor.trim() ||
      !labelSize.trim() ||
      !ups.trim() ||
      !coreSize.trim() ||
      !labelsPerRoll ||
      !rollsPerBox ||
      !boxesRequired
    ) {
      setErrorMsg('All specification fields are mandatory.');
      return;
    }

    const payload = {
      custom_paper_type: paperType.trim(),
      custom_paper_color: paperColor.trim(),
      custom_label_size: labelSize.trim(),
      custom_ups: ups.trim(),
      custom_core_size: coreSize.trim(),
      custom_winding_type: windingType,
      custom_labels_per_roll: parseInt(labelsPerRoll, 10),
      custom_rolls_per_box: parseInt(rollsPerBox, 10),
      boxes_required: parseInt(boxesRequired, 10),
      notes: notes.trim() || undefined,
    };

    startTransition(async () => {
      const res = await submitCustomOrderAction(payload);
      if (res.success) {
        toast.success('Your custom order request has been submitted successfully!', 'Order Submitted');
        // Reset form
        setPaperType('');
        setPaperColor('');
        setLabelSize('');
        setUps('');
        setCoreSize('');
        setWindingType('out');
        setLabelsPerRoll('');
        setRollsPerBox('');
        setBoxesRequired('1');
        setNotes('');

        // Redirect to orders history
        setTimeout(() => router.push('/customer/orders'), 1000);
      } else {
        setErrorMsg(res.error || 'Failed to submit custom order.');
      }
    });
  };

  return (
    <div className="flex-1 p-6 md:p-8 space-y-6 w-full">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <p className="text-sm text-slate-500">
            Specify customized dimensions, colors, and layouts below to submit a custom B2B order request.
          </p>
        </div>
      </div>

      {/* Outcome banners */}
      {errorMsg && (
        <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Custom form */}
      <div className="soft-card p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* All specification + quantity fields in a single 3-col grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="custom-paper" className="text-xs font-semibold text-slate-700">
                Custom Paper Type / Material
              </Label>
              <div className="relative">
                <Input
                  id="custom-paper"
                  placeholder="Polyester Matte, Glossy Metallic"
                  value={paperType}
                  onChange={(e) => setPaperType(e.target.value)}
                  className="pl-10 h-11 bg-white border-slate-200 text-slate-800 placeholder-slate-400/70 rounded-xl focus-visible:ring-indigo-650/30"
                  required
                />
                <CylinderRoll className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-color" className="text-xs font-semibold text-slate-700">
                Custom Paper Color
              </Label>
              <div className="relative">
                <Input
                  id="custom-color"
                  placeholder="Metallic Silver, Fluorescent Green"
                  value={paperColor}
                  onChange={(e) => setPaperColor(e.target.value)}
                  className="pl-10 h-11 bg-white border-slate-200 text-slate-800 placeholder-slate-400/70 rounded-xl focus-visible:ring-indigo-650/30"
                  required
                />
                <Palette className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-size" className="text-xs font-semibold text-slate-700">
                Custom Label Size
              </Label>
              <div className="relative">
                <Input
                  id="custom-size"
                  placeholder="75x35 mm, 3x2 inch"
                  value={labelSize}
                  onChange={(e) => setLabelSize(e.target.value)}
                  className="pl-10 h-11 bg-white border-slate-200 text-slate-800 placeholder-slate-400/70 rounded-xl focus-visible:ring-indigo-650/30"
                  required
                />
                <RulerHorizontal className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-ups" className="text-xs font-semibold text-slate-700">
                Custom UPS Layout
              </Label>
              <div className="relative">
                <Input
                  id="custom-ups"
                  placeholder="3 UPS, 2 UPS Across"
                  value={ups}
                  onChange={(e) => setUps(e.target.value)}
                  className="pl-10 h-11 bg-white border-slate-200 text-slate-800 placeholder-slate-400/70 rounded-xl focus-visible:ring-indigo-650/30"
                  required
                />
                <Grid2x2 className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-core" className="text-xs font-semibold text-slate-700">
                Custom Core Size
              </Label>
              <div className="relative">
                <Input
                  id="custom-core"
                  placeholder="2 inch, 45 mm"
                  value={coreSize}
                  onChange={(e) => setCoreSize(e.target.value)}
                  className="pl-10 h-11 bg-white border-slate-200 text-slate-800 placeholder-slate-400/70 rounded-xl focus-visible:ring-indigo-650/30"
                  required
                />
                <WindingGauge className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-winding" className="text-xs font-semibold text-slate-700">
                Custom Winding Direction
              </Label>
              <Select value={windingType} onValueChange={(val) => setWindingType(val || 'out')}>
                <SelectTrigger id="custom-winding" size="lg" className="bg-white border-slate-200 text-slate-800 rounded-xl">
                  <SelectValue placeholder="Select winding" />
                </SelectTrigger>
                <SelectContent className="bg-white border border-slate-200 text-slate-950">
                  <SelectItem value="out">Out (Standard)</SelectItem>
                  <SelectItem value="in">In</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-labels-roll" className="text-xs font-semibold text-slate-700">
                Labels per Roll
              </Label>
              <Input
                id="custom-labels-roll"
                type="number"
                placeholder="1500"
                value={labelsPerRoll}
                onChange={(e) => setLabelsPerRoll(e.target.value)}
                className="h-11 bg-white border-slate-200 text-slate-805 placeholder-slate-400/70 rounded-xl focus-visible:ring-indigo-650/30 font-semibold"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-rolls-box" className="text-xs font-semibold text-slate-700">
                Rolls per Box
              </Label>
              <Input
                id="custom-rolls-box"
                type="number"
                placeholder="12"
                value={rollsPerBox}
                onChange={(e) => setRollsPerBox(e.target.value)}
                className="h-11 bg-white border-slate-200 text-slate-805 placeholder-slate-400/70 rounded-xl focus-visible:ring-indigo-650/30 font-semibold"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-boxes" className="text-xs font-semibold text-slate-700">
                Boxes Required
              </Label>
              <Input
                id="custom-boxes"
                type="number"
                min="1"
                placeholder="5"
                value={boxesRequired}
                onChange={(e) => setBoxesRequired(e.target.value)}
                className="h-11 bg-white border-slate-200 text-slate-805 placeholder-slate-400/70 rounded-xl focus-visible:ring-indigo-650/30 font-semibold"
                required
              />
            </div>

            {/* Notes — 2 cols */}
            <div className="space-y-2 md:col-span-2 border-t border-slate-100 pt-6">
              <Label htmlFor="custom-notes" className="text-xs font-semibold text-slate-700">
                Custom Order Description / Notes
              </Label>
              <div className="relative">
                <Textarea
                  id="custom-notes"
                  placeholder="Detail operational context, adhesive requirements, backing material specifications, shipping arrangements..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="pl-10 bg-white border-slate-200 text-slate-800 placeholder-slate-400/70 rounded-xl focus-visible:ring-indigo-650/30 min-h-28 resize-none text-xs"
                />
                <FileText className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            {/* Submit — 1 col, aligned to bottom */}
            <div className="md:col-span-1 border-t border-slate-100 pt-6 flex items-end">
              <Button
                type="submit"
                disabled={isPending}
                className="w-full bg-indigo-650 hover:bg-indigo-755 text-white font-semibold rounded-xl py-3.5 shadow-[0_4px_12px_rgba(79,70,229,0.1)] flex items-center justify-center gap-2 cursor-pointer group transition-all duration-200 hover:scale-[1.01]"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <FileCheck2 className="w-4 h-4" />
                    <span>Submit Custom Order</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
