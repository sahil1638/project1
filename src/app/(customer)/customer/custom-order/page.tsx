'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileCheck2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  Info,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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
        setSuccessMsg('Your custom order request has been submitted successfully!');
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
    <div className="flex-1 p-6 md:p-8 space-y-6 max-w-3xl mx-auto w-full">
      {/* Header section */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-white to-teal-200">
            Custom Specification Order
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Specify customized dimensions, colors, and layouts below to submit a custom B2B order request.
          </p>
        </div>
      </div>

      {/* Outcome banners */}
      {successMsg && (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Custom form */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 md:p-8 backdrop-blur-md">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex items-start gap-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 p-4 rounded-xl text-xs leading-relaxed">
            <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p>
              Custom specifications do not reference existing catalog configurations. Please input precise values representing your required dimensions and winding options. Custom orders initially reside in **Draft** status pending administrative review and approval.
            </p>
          </div>

          {/* Specifications fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="custom-paper" className="text-xs font-semibold text-slate-300">
                Custom Paper Type / Material
              </Label>
              <Input
                id="custom-paper"
                placeholder="e.g. Polyester Matte, Glossy Metallic"
                value={paperType}
                onChange={(e) => setPaperType(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-color" className="text-xs font-semibold text-slate-300">
                Custom Paper Color
              </Label>
              <Input
                id="custom-color"
                placeholder="e.g. Metallic Silver, Fluorescent Green"
                value={paperColor}
                onChange={(e) => setPaperColor(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-size" className="text-xs font-semibold text-slate-300">
                Custom Label Size
              </Label>
              <Input
                id="custom-size"
                placeholder="e.g. 75x35 mm, 3x2 inch"
                value={labelSize}
                onChange={(e) => setLabelSize(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-ups" className="text-xs font-semibold text-slate-300">
                Custom UPS Layout
              </Label>
              <Input
                id="custom-ups"
                placeholder="e.g. 3 UPS, 2 UPS Across"
                value={ups}
                onChange={(e) => setUps(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-core" className="text-xs font-semibold text-slate-300">
                Custom Core Size
              </Label>
              <Input
                id="custom-core"
                placeholder="e.g. 2 inch, 45 mm"
                value={coreSize}
                onChange={(e) => setCoreSize(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-winding" className="text-xs font-semibold text-slate-300">
                Custom Winding Direction
              </Label>
              <Select value={windingType} onValueChange={(val) => setWindingType(val || 'out')}>
                <SelectTrigger id="custom-winding" className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl">
                  <SelectValue placeholder="Select winding" />
                </SelectTrigger>
                <SelectContent className="bg-slate-950 border-slate-800 text-slate-100">
                  <SelectItem value="out">Out (Standard)</SelectItem>
                  <SelectItem value="in">In</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-slate-850 pt-6">
            <div className="space-y-2">
              <Label htmlFor="custom-labels-roll" className="text-xs font-semibold text-slate-300">
                Labels per Roll
              </Label>
              <Input
                id="custom-labels-roll"
                type="number"
                placeholder="e.g. 1500"
                value={labelsPerRoll}
                onChange={(e) => setLabelsPerRoll(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50 font-semibold"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-rolls-box" className="text-xs font-semibold text-slate-300">
                Rolls per Box
              </Label>
              <Input
                id="custom-rolls-box"
                type="number"
                placeholder="e.g. 12"
                value={rollsPerBox}
                onChange={(e) => setRollsPerBox(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50 font-semibold"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-boxes" className="text-xs font-semibold text-slate-300">
                Boxes Required
              </Label>
              <Input
                id="custom-boxes"
                type="number"
                min="1"
                placeholder="e.g. 5"
                value={boxesRequired}
                onChange={(e) => setBoxesRequired(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50 font-semibold"
                required
              />
            </div>
          </div>

          {/* Operational notes */}
          <div className="space-y-2 border-t border-slate-850 pt-6">
            <Label htmlFor="custom-notes" className="text-xs font-semibold text-slate-300">
              Custom Order Description / Notes
            </Label>
            <Textarea
              id="custom-notes"
              placeholder="Detail operational context, adhesive requirements, backing material specifications, shipping arrangements..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-500 rounded-xl focus-visible:ring-indigo-600/50 min-h-28 resize-none text-xs"
            />
          </div>

          {/* Submit Action */}
          <div className="pt-4 border-t border-slate-850">
            <Button
              type="submit"
              disabled={isPending}
              className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-semibold rounded-xl py-3.5 shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 border border-indigo-500/20 group transition-all duration-200 hover:scale-[1.01]"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Custom Spec Request...</span>
                </>
              ) : (
                <>
                  <FileCheck2 className="w-4 h-4" />
                  <span>Submit Custom Order Draft</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
