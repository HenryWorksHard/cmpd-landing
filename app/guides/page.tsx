import type { Metadata } from 'next';
import Nav from '../_components/Nav';
import { getProgram, perSession } from '../programs';
import { guideFor, shownExercise } from '../guides';
import { MEDICAL_DISCLAIMER } from '../site';
import GuidePicker, { type PickerOption } from './GuidePicker';

// The page for anyone who does not know which guide they need: the PROGRAM
// comment on Instagram and the bio link both land here. They pick an area,
// leave a name and email, and carry on into that guide.

export const metadata: Metadata = {
  title: 'CMPD | Free starter guides',
  description: 'Pick the area you need help with and get the free starter guide: knee, shoulder, lower back, hip, neck, or getting back into training.',
};

// Most asked for first. The picture is the guide's teaser exercise.
const AREAS: { slug: string; label: string; detail: string }[] = [
  { slug: 'lower-back', label: 'Lower back', detail: 'Stiff, sore or it goes on you' },
  { slug: 'knee', label: 'Knee', detail: 'Stairs, squats or getting up' },
  { slug: 'shoulder', label: 'Shoulder', detail: 'Pressing, reaching or overhead' },
  { slug: 'hip', label: 'Hip', detail: 'Tight, weak or sore on one side' },
  { slug: 'neck', label: 'Neck and upper back', detail: 'Desk work, tension or stiffness' },
  { slug: 'return', label: 'No one area', detail: 'I have had time off and want to get back into it' },
];

export default function GuidesPage() {
  const options = AREAS.flatMap((a): PickerOption[] => {
    const program = getProgram(a.slug);
    const guide = guideFor(a.slug);
    if (!program || !guide) return [];
    const shown = shownExercise(guide);
    // Only what the page shows. Anything passed here is in the page's code, so
    // the locked exercises, sets and reps must not be.
    return [
      {
        ...a,
        title: guide.title,
        topic: guide.topic,
        program: program.name,
        weeks: program.weeks,
        session: perSession(program),
        teaser: { slug: program.id, name: shown.name, image: shown.image },
      },
    ];
  });

  return (
    <div className="min-h-screen text-neutral-50">
      <Nav />
      <main className="mx-auto max-w-6xl px-5 pb-24 pt-28 sm:px-6 sm:pt-32">
        <GuidePicker options={options} />
        <p className="mt-12 max-w-3xl text-xs leading-relaxed text-neutral-500">{MEDICAL_DISCLAIMER}</p>
      </main>
    </div>
  );
}
