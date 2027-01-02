// "What we do" on the homepage.
import { GraduationCap, MapPin, Mic, Newspaper, Users } from 'lucide-react';
import Carousel from '@/components/Carousel';
import PhotoCard from '@/components/PhotoCard';

const ICONS = { news: Newspaper, podcast: Mic, directory: MapPin, classes: GraduationCap, community: Users };

export default function WhatWeDo({ items }) {
  return (
    <Carousel id="what-h" title="What we do">
      {items.map(({ key, ...item }) => <PhotoCard key={key} Icon={ICONS[key] || Newspaper} {...item} />)}
    </Carousel>
  );
}
