Nexus.time = function (seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / 60)
    .toString()
    .padStart(2, "0");
  return minutes + ":" + String(whole % 60).padStart(2, "0");
};
