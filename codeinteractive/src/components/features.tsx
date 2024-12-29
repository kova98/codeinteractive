'use client';

import {
  Trophy,
  Medal,
  Users,
  MessageSquare,
  Database,
  Server,
  MessageCircle,
  Link as LinkIcon,
  Radio,
  User,
  File,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

// Define types for our features and projects
interface Feature {
  title: string;
  description: string;
  mediaUrl: string;
}

interface Project {
  title: string;
  description: string;
  icon: React.ReactNode;
}

// Interactive features data
const features: Feature[] = [
  {
    title: 'Code Editor',
    description: 'Write and run code in a fully featured code editor',
    mediaUrl: '/editor.mp4',
  },
  {
    title: 'Instant Feedback',
    description: 'Receive immediate feedback on your code submissions',
    mediaUrl: '/feedback.mp4',
  },
  {
    title: 'Step-by-Step Guidance',
    description: 'Follow clear steps to complete each tutorial',
    mediaUrl: '/steps.mp4', // Replace with your actual gif/video URL
  },
];

// Project showcase data
const projects: Project[] = [
  {
    title: 'Chat App',
    description: 'Build a real-time chat application with channels and server management',
    icon: <MessageSquare className="w-8 h-8" />,
  },
  {
    title: 'File Upload Service',
    description: 'Create a social media platform with feeds and profiles',
    icon: <File className="w-8 h-8" />,
  },
  {
    title: 'URL Shortener',
    description: 'Build a URL shortener service with tracking and analytics for shortened links.',
    icon: <LinkIcon className="w-8 h-8" />,
  },
  {
    title: 'Task Manager',
    description: 'Build a simple task management API with user authentication and CRUD operations.',
    icon: <MessageSquare className="w-8 h-8" />,
  },
];

export default function FeaturesPage() {
  const [selectedFeature, setSelectedFeature] = useState<Feature>(features[0]);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      // Pause and reset the video
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      // Reload the video source and play
      videoRef.current.load();
      videoRef.current.play();
    }
  }, [selectedFeature]);
  return (
    <div id="features" className="p-4 flex gap-12 flex-col md:p-32 py-12 space-y-16 md:space-y-24 md:py-16 lg:py-24">
      {/* Fun, Interactive Experience Section */}
      <div className="grid grid-rows-3 grid-cols-3 gap-x-6 md:gap-x-12 items-start">
        <div className="space-y-4 md:space-y-6 col-span-3 row-span-1">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight lg:text-5xl">Make learning fun</h2>
          <h3 className="text-lg md:text-xl text-muted-foreground">
            Interactive coding tutorials that keep you engaged
          </h3>
        </div>

        <div className="row-span-2 col-span-3 md:col-span-1 space-y-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className={cn(
                'p-4 md:p-6 rounded-lg cursor-pointer transition-colors',
                selectedFeature.title === feature.title ? 'bg-primary/10 text-primary' : 'hover:bg-muted'
              )}
              onClick={() => setSelectedFeature(feature)}
            >
              <h4 className="text-lg font-medium">{feature.title}</h4>
              <p
                className={cn(
                  'text-sm',
                  selectedFeature.title === feature.title ? 'text-primary/80' : 'text-muted-foreground'
                )}
              >
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        <div className="aspect-video rounded-lg row-span-2 col-span-3 md:col-span-2 pt-4 md:pt-0">
          <video
            className="w-full h-auto rounded-xl object-cover"
            preload="auto"
            autoPlay
            muted
            playsInline
            loop
            ref={videoRef}
          >
            <source src={selectedFeature.mediaUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      </div>

      {/* Progress Tracking Section */}
      <div className="grid gap-10 md:gap-x-36 grid-cols-1 md:grid-cols-2 py-8">
        <div className="flex flex-col gap-6 justify-start">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight lg:text-5xl">Stay on track</h2>
          <h3 className="text-lg md:text-xl text-muted-foreground">
            Tracking and celebrating your progress keeps you motivated
          </h3>
          <Button size="lg" asChild className="hidden md:inline-flex mt-auto md:w-2/3 text-lg py-6 px-8">
            <a href="/tutorials">Start Now</a>
          </Button>
        </div>

        <div className="flex flex-col gap-10 md:row-start-1 md:col-start-2">
          <div className="flex gap-4">
            <Trophy className="w-8 h-8 text-primary" />
            <div className="space-y-1">
              <h4 className="text-lg font-medium">Progress Tracking</h4>
              <p className="text-muted-foreground">Track your completion rates and learning milestones</p>
            </div>
          </div>
          <div className="flex gap-4">
            <Medal className="w-8 h-8 text-primary" />
            <div className="space-y-1">
              <h4 className="text-lg font-medium">Achievements</h4>
              <p className="text-muted-foreground">Earn points and badges as you complete courses</p>
            </div>
          </div>
          <div className="flex gap-4">
            <Users className="w-8 h-8 text-primary" />
            <div className="space-y-1">
              <h4 className="text-lg font-medium">Leaderboards</h4>
              <p className="text-muted-foreground">Compete with other learners and showcase your ranking</p>
            </div>
          </div>
        </div>
        <Button size="lg" asChild className="w-full md:hidden text-lg py-6 px-8">
          <a href="/tutorials">Start Now</a>
        </Button>
      </div>

      {/* Learn the Fundamentals Section */}
      <div className="flex flex-col items-center py-12 space-y-12">
        <div className="text-center space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight lg:text-5xl">Master the fundamentals</h2>
          <h3 className="text-lg md:text-xl text-muted-foreground">Learn just enough to build anything</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6 w-full">
          <div className="p-4 md:p-6 rounded-xl bg-primary/5 space-y-3 md:space-y-4">
            <Database className="w-8 h-8 text-primary" />
            <h4 className="text-lg font-medium">Entity Framework</h4>
            <p className="text-sm text-muted-foreground">Save and get stuff from the database</p>
          </div>

          <div className="p-4 md:p-6 rounded-xl bg-primary/5 space-y-3 md:space-y-4">
            <Server className="w-8 h-8 text-primary" />
            <h4 className="text-lg font-medium">REST APIs</h4>
            <p className="text-sm text-muted-foreground">Expose your app to the web</p>
          </div>

          <div className="p-4 md:p-6 rounded-xl bg-primary/5 space-y-3 md:space-y-4">
            <MessageCircle className="w-8 h-8 text-primary" />
            <h4 className="text-lg font-medium">Message Buses</h4>
            <p className="text-sm text-muted-foreground">Send and receive messages asynchronously</p>
          </div>

          <div className="p-4 md:p-6 rounded-xl bg-primary/5 space-y-3 md:space-y-4">
            <Radio className="w-8 h-8 text-primary" />
            <h4 className="text-lg font-medium">SignalR</h4>
            <p className="text-sm text-muted-foreground">Make stuff happen in real time</p>
          </div>

          <div className="p-4 md:p-6 rounded-xl bg-primary/5 space-y-3 md:space-y-4">
            <User className="w-8 h-8 text-primary" />
            <h4 className="text-lg font-medium">Auth</h4>
            <p className="text-sm text-muted-foreground">Keep your app secure</p>
          </div>
        </div>
      </div>

      {/* Real Life Projects Section */}
      <div className="grid gap-10 md:gap-x-36 grid-cols-1 md:grid-cols-2 py-8">
        <div className="flex flex-col gap-6 justify-start">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight lg:text-5xl">Build real projects</h2>
          <h3 className="text-lg md:text-xl text-muted-foreground">
            Take what you’ve learned and create something amazing.
          </h3>
          <Button size="lg" asChild className="hidden md:inline-flex mt-auto md:w-2/3 text-lg py-6 px-8">
            <a href="/tutorials">Start Building</a>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 md:row-start-1 md:col-start-2 max-w-3xl">
          {projects.map((project) => (
            <Card key={project.title} className="flex flex-col ">
              <CardHeader className="flex h-full p-4 md:p-6">
                <div className="flex flex-col gap-4 h-full">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary w-fit">{project.icon}</div>
                  <div className="space-y-1.5">
                    <CardTitle>{project.title}</CardTitle>
                    <CardDescription>{project.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
        <Button size="lg" asChild className="w-full md:hidden text-lg py-6 px-8">
          <a href="/tutorials">Start Building</a>
        </Button>
      </div>
    </div>
  );
}
