# Questions someone will ask about quickyy

Twelve answers she can say out loud. Short on purpose.

## 1. What is quickyy, in a minute?

It walks a person through a phone task one screen at a time. Each screen is a real
screenshot with a ring on the spot to tap, one line of text in her language, and a
voice that reads the line. It is built for someone who finds a whole app
overwhelming and needs the next single step.

## 2. Why not just record a video of the task?

A video runs at its own speed and cannot answer a question. Here she moves forward
only when she has done the step, the ring stays on the exact spot, and the line can
be read or heard again as often as she wants. A video is also hard to edit when one
button moves. Here the guide is data, so one step changes without re-recording
anything.

## 3. Why is the tap position stored as a number instead of drawn on the picture?

Because the picture gets drawn at many sizes, on a laptop and on a phone. I store the
spot as a percentage of the image and work out the pixels at run time, so the ring
lands on the same button everywhere. If the spot were painted into the screenshot it
would drift the moment the phone frame changed size.

## 4. Why does the guide live on the phone instead of a server?

So it works with no internet, which is the common case for the person using it. The
guides and their screenshots sit in IndexedDB, and the whole runner is local. Sync
is there for a second device, and it is optional.

## 5. Why is the spoken line stored separately from the line on screen?

The screen shows Roman Hinglish because that is what she reads easily. The phone's
voice needs Devanagari to say the same sentence with the right sounds, so each step
keeps both. Only Hinglish needs that second line. The other four languages are
already written in their own script, so one line does both jobs.

## 6. Where do the name, date of birth and address live, and why there?

On her device only. Those fields are never sent to the cloud and the shared page
never asks for them, so a link she sends cannot leak them. The cost is that a second
device does not have them until she types them again, and a paste step in a shared
guide shows the instruction without a value to copy.

## 7. What happens if the same guide is edited on two phones?

The local copy wins and gets pushed up, so the other edit is lost. There is no merge
and I say so plainly. For one person with one phone this does not come up, and a real
merge would need a version history I have not built.

## 8. How do you stop someone opening a guide that was not shared?

The rule sits in the database, not in the app. Postgres row level security lets a
signed-in person touch only their own rows, and lets anyone read only rows marked
published. The app's code cannot be the guard here, because anyone can call the
database API directly with the publishable key.

## 9. Why does the Gemini key sit on a server instead of in the app?

Anything shipped to the browser can be read, so a key in the app is a key given away.
The key lives in the edge function's environment, the function needs a signed-in
session to answer, and the browser only ever sees the answer. Until that function is
deployed, the ask box is hidden and the app runs without it.

## 10. What is the weakest part of this build?

The sync. It compares timestamps and lets the local copy win, which is simple and
safe for one device, and it loses an edit when two devices change the same guide.
The second weak spot is that a screenshot over 2 MB does not sync at all, because
screenshots travel inside the database row instead of a storage bucket.

## 11. What would you do differently if you started again?

I would put screenshots in a storage bucket from the start, so guides stay small and
sync has no size limit. I would also keep a version number on each guide from day
one, which makes a real merge possible later.

## 12. What does not work yet?

No recorded voice, so the device voice speaks. No merge for two devices. No accounts
screen beyond the email link. The ask box does run against Gemini, through a server
route, but it answers one question at a time with no memory of the last one, and the
sync has not been tested against a live database because the tables have not been
created yet. The checks I run are browser scripts outside the
repo, not a test suite inside it.
