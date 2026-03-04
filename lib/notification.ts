import { prisma } from './prisma';

export async function createNotification(params: {
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  imageUrl?: string;
  eventId?: string;
}) {
  return await prisma.notification.create({
    data: params,
  });
}

export async function sendEventReminder(eventId: string, hoursBeforeEvent: number) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: { registrations: { include: { user: true } } },
  });

  if (!event) return;

  for (const reg of event.registrations) {
    await createNotification({
      userId: reg.userId,
      type: 'event_reminder',
      title: `Reminder: ${event.title}`,
      message: `Your event starts in ${hoursBeforeEvent} hour${hoursBeforeEvent > 1 ? 's' : ''}`,
      link: `/events/${event.slug}`,
      eventId: event.id,
    });
  }
}
