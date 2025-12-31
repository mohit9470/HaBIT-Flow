export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    console.log("This browser does not support desktop notification");
    return;
  }
  
  if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
    await Notification.requestPermission();
  }
};

export const sendNotification = (title: string, body: string) => {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: '/icon.png', // Placeholder, assumes app icon exists or browser default
      silent: false,
    });
  }
};

export const checkAndSendCongratulation = (
  completedCount: number,
  totalHabits: number,
  lastCongratulatedDate: string | null
): string | null => {
  const today = new Date().toISOString().split('T')[0];
  
  if (totalHabits > 0 && completedCount === totalHabits && lastCongratulatedDate !== today) {
    sendNotification(
      "Daily Goal Achieved! 🎉",
      "Excellent work! You've completed all your habits for today."
    );
    return today;
  }
  return lastCongratulatedDate;
};
