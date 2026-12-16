from pathlib import Path
p=Path('assets/js/home.js');s=p.read_text(encoding='utf-8-sig')
needle="  stage.style.setProperty('--phone-content-y', `${-contentDistance * smooth(segment(p, .30, .94))}px`);"
replacement=needle+'''
  // Highlight the benefit matching the section approaching the phone screen center.
  const contentOffset = contentDistance * smooth(segment(p, .30, .94));
  const visibleCenter = contentOffset + screenHeight * .5;
  const eventSection = document.querySelector('.phone-event');
  const rsvpSection = document.querySelector('.phone-rsvp');
  const activeBenefit = rsvpSection && visibleCenter >= rsvpSection.offsetTop ? 2 : visibleCenter >= eventSection.offsetTop ? 1 : 0;
  document.querySelectorAll('.story-card').forEach((card, index) => card.classList.toggle('is-active', index === activeBenefit));
'''
assert needle in s
s=s.replace(needle,replacement)
p.write_text(s,encoding='utf-8')
