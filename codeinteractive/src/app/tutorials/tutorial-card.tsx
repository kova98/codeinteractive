'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Calculator,
  ChevronDown,
  ChevronUp,
  ListTodo,
  Database,
  ServerCrash,
  Radio,
  MessageSquare,
  ClipboardList,
  Link,
  Code,
  BookOpen,
  Clock,
  MessageCircle,
  Lock,
  TestTube2,
} from 'lucide-react';
import { Tutorial } from '@/lib/models';
import StartButton from './start-button';

export default function TutorialCard({ tutorial }: { tutorial: Tutorial }) {
  const [isExpanded, setIsExpanded] = useState(false);

  function img(id: string) {
    switch (id) {
      // Beginner tutorials
      case 'dotnet-csharp-basics':
        return <Code className="w-12 h-12" />;
      case 'dotnet-calculator-project':
        return <Calculator className="w-12 h-12" />;
      case 'dotnet-todo-project':
        return <ListTodo className="w-12 h-12" />;

      // Intermediate tutorials
      case 'dotnet-ef-basics':
        return <Database className="w-12 h-12" />;
      case 'dotnet-web-api':
        return <ServerCrash className="w-12 h-12" />;
      case 'dotnet-url-shortener':
        return <Link className="w-12 h-12" />;

      // Advanced tutorials
      case 'dotnet-signalr':
        return <Radio className="w-12 h-12" />;
      case 'dotnet-chat-app':
        return <MessageSquare className="w-12 h-12" />;
      case 'dotnet-task-manager':
        return <ClipboardList className="w-12 h-12" />;

      // New tutorials
      case 'dotnet-message-bus':
        return <MessageCircle className="w-12 h-12" />;
      case 'dotnet-auth-basics':
        return <Lock className="w-12 h-12" />;

      case 'dotnet-unit-testing':
        return <TestTube2 className="w-12 h-12" />;

      default:
        return <span>{id}</span>; // Keeping the fallback to see missing icons
    }
  }

  function formatDuration(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours === 0) {
      return `${remainingMinutes}m`;
    }

    if (remainingMinutes === 0) {
      return `${hours}h`;
    }

    return `${hours}h ${remainingMinutes}m`;
  }

  function getTutorialStats(chapters: { duration: number }[]) {
    const totalDuration = chapters.reduce((sum, chapter) => sum + chapter.duration, 0);
    const chapterCount = chapters.length;

    return {
      label: `${chapterCount} ${chapterCount === 1 ? 'lesson' : 'lessons'}`,
      duration: formatDuration(totalDuration),
    };
  }

  const stats = getTutorialStats(tutorial.chapters);

  return (
    <Card className="w-full max-w-2xl transition-all duration-200 hover:shadow-md">
      <div onClick={() => setIsExpanded(!isExpanded)} className="flex items-center gap-4 p-4 cursor-pointer">
        {/* Left: Image */}
        <div className="relative shrink-0">{img(tutorial.id)}</div>

        {/* Middle: Title and Description */}
        <div className="flex-grow min-w-0">
          {/*<div className="flex items-center gap-2 mb-1">*/}
          {/*  <GraduationCap className="w-4 h-4 text-muted-foreground" />*/}
          {/*  <span className="text-sm font-medium text-muted-foreground">{tutorial.level || 'Beginner'}</span>*/}
          {/*</div>*/}
          <h3 className="font-semibold truncate text-lg">{tutorial.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-1">
            {tutorial.description || 'No description available.'}
          </p>
        </div>

        {/* Right: Lessons Count & Expand Icon */}
        <div className="flex flex-col items-end gap-2">
          <Badge variant={'secondary'} className="px-2 py-1">
            {tutorial.level}
          </Badge>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <CardContent className="border-t pt-4 pb-4">
          <div className="space-y-4">
            {/* Lessons List */}
            <div className="space-y-2">
              {tutorial.chapters.map((lesson, index) => (
                <div key={index} className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/50">
                  <span className="text-sm font-medium">
                    {index + 1}. {lesson.title}
                  </span>
                  <div className="text-sm text-muted-foreground">{formatDuration(lesson.duration)}</div>
                </div>
              ))}
            </div>

            {/* Start Button */}
            <div className="flex justify-between">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <BookOpen className="w-4 h-4" />
                  {stats.label}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {stats.duration}
                </div>
              </div>
              <StartButton 
                tutorialId={tutorial.id} 
              />
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
