import { ChapterSelector } from '@/app/demo/chapter-selector';
import { PartSelector } from '@/app/demo/part-selector';

export default function Demo() {
  return (
    <>
      <div className={'grid grid-cols-2 h-screen p-5'}>
        <div className={'col-span-1  flex-col'}>
          <div className={'flex flex-row gap-3'}>
            <ChapterSelector />
            <PartSelector />
          </div>
          <div>markdown text</div>
        </div>
        <div className={'col-span-1 bg-gray-100'}>
          <h1>editor</h1>
        </div>
      </div>
    </>
  );
}
