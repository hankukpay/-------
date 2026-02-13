import React from 'react';
import { EventListBlock } from '@/app/(homepage)/[locale]/events/event-list.block';
import { getOngoingEvents } from '@/app/libs/action/event.actions';

export default async function Page() {
  const list = await getOngoingEvents();
  return <EventListBlock events={list}></EventListBlock>;
}
