# Codeinteractive Dev Diary

## Intro

I've wanted to build this project for more than a year now, but it was never the right time. I have consistently struggled
with finding time and energy to work on it, and it has been a lingering dissatisfaction of mine.

This will change today.

Starting today (October 23rd 2024), **each day** I will spend **at least 30 minutes** working on this project. I don't expect to be very productive most days, but each day, for at least 30 minutes, I will stare at the screen and force myself to work.

I will not skip days and make up for it the next day.  
I will not use regular work, busy days, sad days or sickness as an excuse.  
I will not procrastinate or consume any content in this designated time.  
This time that I have allocated is sacred to me and I will protect it.
I will make every minute count.  
Whatever happens, I will keep this promise to myself.

I will keep at this until I've completed the project. The definition of completed is to be determined, but will at least consist of a usable product used by real people.

Each day, I will track time spent and write down not only technical progress, but also thoughts and feelings.

One day, I will look back at this document with pride.

A journey of a thousand miles begins with a single step, and today I make my first.

## 2024/23/10

### Notes

The current state of the project is that I've given up on trying to set up Firecracker and moved to a simple solution of running the code inside Docker. I will build the product using Docker and worry about scaling and security later.

I'm trying to run code inside my docker container, but can't get get the dotnet command to work. I've installed dotnet using instructions from the Microsoft docs, but the PATH doesn't seem to be configured.

exec: "dotnet": executable file not found in $PATH

I've found new instructions, and now it works flawlessly.

I've managed to set up a test environment for a user and run the tests by hitting the endpoint. I now have to be able to update files, and have the output of the test be sent back as the response. Once I've done that, I will switch to testing using the UI.

All done, I can switch to the UI now. It's been a while since I've worked on it and I'm very excited.

Set up CORS, done some refactoring. I can see output in the UI (error), and that's where I'll wrap things up.

Tomorrow, I need to organize the test project into different files and get it to run properly

### Info

**logged:** 2h 45m @ 23:05  
**feeling:** productive, satisfied with progress

## 2024/24/10

### Notes

Today I will try to get the tests to run properly through the UI.

I've struggled with various issues, mostly setting up the test project and making it run properly. Seems like dotnet doesn't like simple single project structures, so I've given up and created a full blown solution (sigh).

After I set the project up, I struggled with some phantom files left over which were causing issues when trying to run the tests. While I was trying to fix that, I accidentally deleted the whole test project, so I spent some time recreating it. Luckily it's just a few files.

I'm still dealing with issues related to encoding (I think) and sending the editor content from the frontend. The content seems to be arriving out of order. Not sure how that's possible. I'll have to investigate further, but I'm calling it for the day.

### Info

**logged:** 2h @ 23:05
**feeling:** puzzled, tired, a bit disappointed I didnt't complete my goal

## 2024/25/10

### Notes

Now I'm wondering if this is even a good approach at all. Maybe I should try setting up code-server instead? That way, one day I could let the users use the vscode on their pc, which would probably be a more comfortable user experience. I'll explore this idea.

After exploring a little and trying to set it up, I'm surprised at how easy it actually is. I was able to set up code-server and embed it inside my app very quickly. With a little configuration, I can get it to nicely fit in, without excessive UI elements. I'm really happy with the result. This is the direction I'll be going.

I will need to think about how to set this new configuration up, as this approach doesn't allow me to use a single vm for multiple users anymore, so we're back to the initial idea of single VM per user.

Now, I need to load the code for each step. I decided earlier that the best way to do this would be to create a repository for each course, and have branches for each step. Then, I can simply use git to change the steps.

I set up the course repo and step loading. I'm now struggling with setting the open file.
The code-server command comes up with an error, and code -r opens the file in the running instance of vscode, not the code-server. I'll revisit this later.

Now I have to set up running the tests. I think I would like to keep the "run tests" button, but how am i going to display the results?

I set up the run tests button to simply call "dotnet test" and display the results in a box under the editor. Not very pretty, but enough for now. The first few times the tests worked flawlessly, however, I'm getting a weird error now. I'll take care of that tommorrow.

I can't believe I set all of this up in one evening. Wish I tried code-server much earlier.

### Info

**logged:** 4h @ 01:20  
**feeling:** happy, satisfied, extremely excited

## 2024/26/10

### Notes

Today I will focus on getting the test to run consistently.

The weird error was caused by there literally being no tests. I was running the empty example. (facepalm)

I guess the app works well enough on the local machine. Now I need to make sure it runs on Docker.

I'm making good progress. I got it to run inside the Docker container and the UI to open files, but I'm having difficulties applying the vscode settings and running tests seems really slow.

Fixed the vscode settings not applying, and the tests seem to be slow only on the first run. I'll look into improving performance in a later stage. I still have the issue of the project directory not being opened on start, but I'll think about that later.

The app now runs well enough and is usable on Docker. I'm thinking if it would be a good time for thinking about deployment and adding more content. I was thinking of leaving content for the weekdays when I'm more tired, and focusing on developing the platform on the weekends. A full course should be completed before public testing. Once I complete a full course, I could focus on setting up user accounts and getting my first test users. I still haven't figured out how I'm going to be deploying it. I'm unsure of how heavy these docker containers will be, now that they're running the code-server. Maybe I could do a test run on my playground droplet?

Another issue is multitenancy. How am I going to handle multiple users? Each user gets its docker container? I figured that would be pretty expensive. Setting up multitenancy on a single container would be amazing, however, I'm fearing I'll have to use Firecracker in the end.

After deploying it, I keep getting this weird error where trying to change the file opened comes back with "500". I found an issue on GitHub, no responses https://github.com/coder/code-server/issues/6977. I cannot reproduce it, it seems to appear randomly. Once it does, only restarting code-server helps.

Regarding the speed of the tests. I realized the slowness is because of the restore. If I could run dotnet restore on user initialization, that could resolve the issue?.

I might have to create a vscode extension for some more advanced features. For example, I would like to only show certain files in the explorer. Not sure if that's possible with native vscode.

I'm thinking about creating Docker tutorials as well. For that, I would really need to use firecracker, so I'm thinking about that idea again.

Anyways, focus right now would be getting the demo ready for real users. Current blockers for that are:

- iframe not rendering in production (ssl needed)
- no unique environments
- no user accounts

I'll probably need an orchestrator layer that will take care of starting and stopping stale containers, as well as ssl termination

### Info

**logged:** 11h @ 23:31  
**feeling:** extremely tired, happy with progress, eager to finish

## 2024/27/10

### Notes

It's Sunday and I don't have much time, so today I would like to think about how I'm going to set up the orchestration layer.

I'll now have two apps

Orchestrator

- deployed at the front, exposed to the clients
- authenticate users
- start, set up, and stop containers
- keep track of active containers and route users to their containers

Driver

- deployed inside the container
- run commands
- change step

How will I handle authentication? I would definitely like to support OAuth with at least GitHub and Google providers, but also simple email + password with confirmation. I would like to use some managed service that can easily integrate with both my next js app and the backend. If possible, I would like to avoid managing auth at all. Worst case scenario, I deploy my own Keycloak or something.

How will I start and stop containers? How fast is starting them with docker? Actually, let's not worry about performance at all in this stage. Keeping track of started containers should be easy enough on a single machine. Routing will be more complicated, as I've never done that before. Do I even need routing? Can I simply start a container, and return the address to the client? Then, the client can talk directly to the container, without going through the orchestrator? Can this be done by kubernetes? How big will the overhead be? Can I use Kubernetes with firacracker later down the line? Can I use a managed solution like AWS Fargate? How expensive would that be? I'll have to do much more research

### Info

**logged:** 1h @ 20:00  
**feeling:** worried, unsure on how to proceed

## 2024/28/10

### Notes

I've had a terrible Monday and I don't have much time, so today I'll do a quick research session to try and figure out if using Fargate would make sense.

A managed kubernetes cluster on DigitalOcean goes for 24$ for 4GB RAM / 2vCPU / 80 GB storage
Same price and same configuration for a droplet.

According to my research, Kubernetes would have a learning curve and would have a slight overhead, but Docker would be simpler. Going with Docker would probably be easier at the beginning, but scaling and managing inactive containers would probably be easier with Kubernetes.

As I have no idea what exactly awaits me in regards to scaling and maintaining these containers, I think I would get more value out of building the orchestration myself. I'll make a bunch of mistakes and learn a ton. I don't have to rush and I can always move to kubernetes later if I need to. For now, I'll keep it simple. A single VM employing the set up I laid out yesterday.

Regarding authentication, I did some research and ended up on Supabase for now. It seems easy enough to set up and offers a generous free tier.

So, having decided that, here's the ordered TODO list:

- resolve iframe not rendering in production (set up SSL)
- set up orchestrator
- deploy, ask for feedback
- set up user accounts

### Info

**logged:** 1h 15min @ 22:30  
**feeling:** satisfied with the planning and decisions made, excited to start implementing

## 2024/29/10

### Notes

I'm feeling well enough this evening, so I'll try and put a few hours in. Today, I will try and set up the SSL in prod.

Finished the SSL setup. Had to set up a quick nginx proxy, but everything works fine now. It's going to change very soon though, as I'm going to have a code-server for each of the containers.

The next step i setting up the orchestrator. I will need to:

- start and stop containers, assign random free ports on startup
- keep track of containers and their ports
- route each user's traffic to their respective containers' code-server instances

Still not sure how the routing will work, never done that before.

I've cleaned up the driver project a little and created the new orchestrator project. I've added a start endpoint and can start multiple containers with different ports using it.

While I was doing that, I sent the currently deployed demo to my friend. His feedback: it works. lol.

Checking up on the code-server bug before I call it for the day, there has been some development on the issue and it seems like the solution was found: https://github.com/coder/code-server/issues/6977#issuecomment-2445351888

### Info

**logged:** 2h 30min @ 22:50  
**feeling:** happy with progress, tired

## 2024/30/10

### Notes

Didn't feel much like working today, and i kind of lost control of the day, so this is going to be a short session. Today, I hope to set up stopping containers in preparation for routing.

I've added a cleanup that stops all containers when the service is shut down.

I also set the containers memory to 400mb with a 1g memory swap. I've done some brief testing and the codeserver + dotnet test seem to go up to 400-ish MB, so hopefully this will be enough for a decent UX. This does mean, though, that I can only handle about 5 concurrent users with my current machine. I guess that's fine for now.

Now, to figure out the routing. Let's start with the user flow:

1. User clicks to start a course.
2. Request is sent to spin up the container POST orchestrator/start
3. Once response is received, the editor is opened at wss://orchestrator/editor
4. the orchestrator knows to route this connection based on the user id and the port that it keeps track of.

I've refactored and organized the code, and added the container endpoint. It can accept websocket requests and proxy them to the code-server container based on user id. I can see it's sending messages, but I can't test it further now. I'll continue tommorrow.

### Info

**logged:** 1h 40min @ 23:50  
**feeling:** happy with progress, tired

## 2024/31/10

### Notes

Today, I'll further test the container endpoint and try and get it to work in production. I will be very surprised if it works in the state I left it yesterday, but who knows.

My approach has proven to be wrong. The websocket router is irrelevant. The only thing I need to serve is the http endpoint, and the served files will do the rest. However, the served files are now trying to reach other files thinking they're server from the root. However, I'm serving them from /container. So that won't work. I'm exploring other options, namely subdomains with nginx and docker swarm.

Some guy solved this and wrote about it extensively on https://github.com/coder/code-server/pull/1115. There's mentions of detecting idleness as well, which I'm going to need later on. Some useful info here as well: https://github.com/coder/code-server/issues/1636

Here's what I decided to do:

- the orchestrator will be dockerized along with an nginx server
- the orchestrator will modify and reload nginx config whenever needed
- subdomains will be used to route to users' containers, eg. user123.be.codeinteractive.dev/

I've made a lot of progress, but a lot still has to be done. I've set up the nginx and the proxying seems to work. I didn't need to modify the nginx config in the end, I guess nginx is more powerful than I thought.

I can run docker commands on the host from the orchestrator container, and the containers can spin up normally. I can open the code-server, but still can't use it. I get a weird error telling me websocket closed with code 1006.

Tommorrow, I will get it ready for deployment. I need to make the server_name configurable, and fix whatever is making the websocket connection fail.

### Info

**logged:** 3h 30min @ 00:35  
**feeling:** excited

## 2024/01/11

### Notes

Dreamt about the project last night, I was explaining to my coworker how I can run docker commands on the host from a docker container on that host. Needless to say I'm excited to start the day.

Yesterday, after submitting the diary entry, I actually did a little more work because I was so eager to finish, so I'm updating the entry now.

I had to tweak my nginx config a bit to fix the Host header rewriting and allow gzip, and now it seems to be working well.

The issue I have now is that the cleanup doesn't get triggered when I stop the container. Does the go program not receive sigterm when I stop the host container? I will have to look into that.

I've resolved the cleanup issue for now, but I foresee issues in the future. I will get back to this once I implement cleaning up of stale containers.

Before deploying, I have to keep in mind the additional params I had to add to my run docker config. I had to set up the network (creating it should probably also be automated, just in case) and the volume binding for the docker socket

I figured out that if I add /?folder=/tmp/codeinteractive/testing-in-dotnet into the url, the folder will open automatically. This solves some of my issues. I still need to figure out how to make it trust the folder automatically. Probably some config file that I can inject?

Time to test with the UI

I've set everything up, but I'm getting a CORS error and have no idea how that's possible.

It was actually a proxy error resulting in 404, but the browser console error confused me. Anyways, I can load the site use it normally.

Now, I need to set up so that the container is started when a user opens the page, and a nice loading screen is displayed while they wait for it to start.

Now, I need to deploy it to production to make sure the subdomain routing works. To do that, I need to make the nginx config load the domain from env variables

I've set the env var loading using envsubst inside the docker entrypoint script. Good enough. I've put solid 5 hours in, time for a break. In the evening, I will try deploying it to production. If all goes well, I will move onto user accounts.

I managed to deploy it and configure the DNS for it to work. The starting is somehow problematic, unless I go with a hacky way of using localhost as subdomain. I'm going to be changing the starting soon so I'm not going to invest time into that right now, just wanted to verify if the subdomain thing will work.

I will probably need to separate the orchestrator from the nginx because of the SSL.

Time to set up user accounts!

I ended up researching all the different auth options again and considered Next Auth for some time, but decided Supabase is the best choice as I still want to support users and passwords. I ran out of time though, as it's getting pretty late, but I'm generally happy with the progress today.

### Info

**logged:** 7h @ 23:55  
**feeling:** happy with progress

## 2024/02/11

### Notes

Today will be an extremely short session (30 min). I'll try to do as much as I can, but probably won't make any significant progress.

I went through a bit of this guide https://supabase.com/docs/guides/auth/server-side/nextjs but haven't completed it. Seems simple enough, I hope to finish it tommorrow.

### Info

**logged:** 30min @ 20:45  
**feeling:** excited about adding users, sad about lack of time

## 2024/03/11

### Notes

Another short session today as it's Sunday and I'm not feeling well. I'm continuing with the authorization.

I set up everything from the guide, but it's still unclear to me how this is supposed to work. I should take a look at the example github repo instead https://github.com/vercel/next.js/tree/canary/examples/with-supabase and try and copy what's working from there. Not today though, as I've run out of time

### Info

**logged:** 30min @ 23:00  
**feeling:** confused, not very productive

## 2024/04/11

### Notes

No time or energy today either, so I'll do the bare minimum.

I'm looking through the example github repo but I have no idea what I'm looking at. The example doesn't even work. Signing up doesn't do anything, neither does logging in. Supabase is proving to be harder to use than I anticipated.

Seems like the problem was the email wasn't being sent because I need to add the custom SMTP server settings. I've disabled the email confirmation and now the registration works (on the example repo)

The next step is copying everything over to my project and getting it to work. Not today though, as I've run out of time.

### Info

**logged:** 30min @ 23:30  
**feeling:** tired, sad about not having more time

## 2024/05/11

### Notes

Short on time, another 30 min session today.

I copied everything over and it seems to work! I can sign up, sign in, and retrieve the current user.

Next, I need to clean up the styling, and set up protected routes. I won't finish today, but I'm happy with the progress nonetheless.

### Info

**logged:** 30min @ 23:50  
**feeling:** happy with progress even though I don't have much time

## 2024/06/11

### Notes

Another short session today. It's unlikely I'll have more time for the rest of this week. Hopefully I can put more in on the weekend.

I'll start by adding logout functionality so I can test protected routes.

I managed to sign out by using the existing signout action, but now I can't display the sign in page and everything seems to be protected even though i check only on the tutorials page. Just when I thought I knew what I was doing...

Well, that took a while, but I can now sign out and sign in as many times as I like. There's a small ugly header that shows my name and the sign out button, and the /testing path is protected.

Unfortunately that's it for today. Next up, I'll start cleaning up the styling and making it look good.

After that, I'll have to add a courses page that lists all the courses. Can't wait for the weekend.

### Info

**logged:** 30min @ 23:05  
**feeling:** excited

## 2024/07/11

### Notes

I'll start by making the navbar display on the tutorials page.

There's an issue with the supabase component I'm using. It seems to be common, but I didn't manage to resolve it. https://github.com/vercel/next.js/issues/49757

### Info

**logged:** 30min @ 23:55  
**feeling:** tired

## 2024/08/11

### Notes

I fixed the issue with the supabase component. All I had to do was read until the end of the issues thread, the fix was just a few lines.

Next up, I will make the navbar display the username and login/logout buttons depending on whether the user is logged in.

I can now log in and log out using the navbar and it's displayed on the tutorials page.

Next up, I need to make the login and signup page pretty, as the style is messed up, and add a courses page.

### Info

**logged:** 30min @ 23:55  
**feeling:** excited for putting in more hours tomorrow

## 2024/09/11

### Notes

As excited as I was to put in more hours today, life obligations prevailed and I'm once again putting in the bare minimum.

I made the login and signup forms pretty.

### Info

**logged:** 30min @ 21:30  
**feeling:** tired

## 2024/10/11

### Notes

Today, I will try to put in more hours, but I'm not sure if chores will allow it.

I added the tutorials page and a bunch of placeholders for all the articles I've written. I have yet to turn them into actual interactive tutorials, but it's nice to visualize what the website might look like in the future.

I now need to ensure that the correct user is used when starting a container.

Then, I should try and deploy it to production.

I got excited and started researching how I'm going to scale this once more people start using it. I was exploring boot.dev and got some ideas of what to implement in the future. I'm really liking the idea of running AWS Lambdas for these, but I realize I'm nowhere near that stage yet. I guess I should stop daydreaming and get back to work.

I added starting containers when a tutorial is opened, and using the user from auth. I deployed to prod, but I'm getting errors.

Seems like I need to fix this error I've been ignoring for some time. It's related to supabase and the way I access cookies:

`cookies` was called outside a request scope

I fixed that error, but another error is now appearing in production that doesn't appear when run locally.

The reason is that I'm not accepting https requests on my production deployment. I need to configure SSL there, yet again.

I've set up the nginx on the vm, so now I have an nginx routing to nginx routing to docker containers.

I now need to change the certificate to use a wildcard domain.

I've migrated to using the be.codeinteractive.dev domain and set everything up, but now I seem to have an issue with my proxy. This request is failing:

"POST /start HTTP/1.1", host: "rokokovac98.be.codeinteractive.dev"

I'm trying to reach the orchestrator with /start, but its trying to route to the user container. My config must be wrong, but how has it worked locally? Very puzzling

I'm too tired to continue, so I'll have to call it a day. There are some issues possibly related to the endpoint im calling from frontend, or my proxy config.

### Info

**logged:** 7h @ 00:30  
**feeling:** extremely tired, disappointed I didn't finish

## 2024/11/11

### Notes

The issue is that the requests are being caught in the regex location and routed to :8080, as there is no name in the subdomain. The reason it was working locally is because I was calling it with the subdomain localhost, and localhost is the name of my fallback server in the nginx config. :facepalm:

I can fix this with a simple hack without rebuilding the image by using localhost.be.codeinteractive.dev for all orchestrator calls. Good enough.

Ok, it works now, although first the code-server window displays 502 because the container hasn't had time to load yet.

Also, if I kill the container, it will never get started again. I need to build this system to be more resilient to crashes.

I've made the starting more resilient. The start endpoint is now idempotent, and stopped containers can be started without being recreated.

Now, I have to display a loading screen whenever a container isn't ready yet.

I've added a loading indicator.

Now I realize that changing steps is failing with this error:

Failed to execute command: chdir /tmp/rokokovac98/testing-in-dotnet: no such file or directory

I suspect it might be because the folder is hardcoded somewhere.

I added an init endpoint and things almost seem to be working. Code-server is giving me an error which can be ignored for now I guess? Anyways, its nearly midnight and I'm done for today

### Info

**logged:** 5h @ 23:58  
**feeling:** accomplished, happy with progress

## 2024/12/11

### Notes

I'm exhausted today so it will probably be a short session.

It seems like I'm still hardcoding the directory somewhere, as I'm getting this error when I try to open the terminal:

> The terminal process failed to launch: Starting directory (cwd) "/tmp/codeinteractive/testing-in-dotnet" does not exist.

Looks like frontend was the culprit. I was setting the folder in the url.

Now, I will focus on making the test runner ux presentable.

A few issues I can see right away:

- the output display is ugly. I should create a custom component that will parse dotnet test output and display pretty test results.
- running the tests for the first time takes way too long. This is because of the restore. I need to figure out how to run the restore beforehand, or even include the binaries in the docker image so that the containers dont waste bandwidth. Probably an overkill, though.
- I need to remove excessive vscode features
  - this one could be a bit trickier
  - I don't like the "open editors", "timeline", and "outline" on the side
  - "open editors" is not only ugly, but causes problems if they go a step back in the course, as files are missing.
- code-server should have the c# extension installed
- check-cs is being spammed. about 6 requests are made on refresh. Instead of retrying after 1 second, I should retry only if the response code is not 200, and wait for the response on the frontend.

Let's start with the output display.

I've parsed the output result using regex, but can't quite get the error list right.

That's it for today, though. I'll tackle this tomorrow.

### Info

**logged:** 1.5h @ 22:00  
**feeling:** happy with progress, daydreaming about release

## 2024/13/11

### Notes

Short session today, I'll try to finish the output display.

I'm having trouble parsing the output using regex, as I have no idea how to use regex. I was relying on chat gippitty to generate this for me but he has failed me.

I explored other output options, but all other options write to a fail which I would have to read and parse on the backend, and that seems like an overkill.

I managed to get the tests to parse. Tomorrow, I'll figure out how to display them on the screen so it looks good.

### Info

**logged:** 45 min @ 21:45  
**feeling:** happy with progress, daydreaming about release

## 2024/14/11

### Notes

Extremely tired today, so I'll do the bare minimum.

I've finished the test display. Looks good enough for now, but I might revisit the design later.

I've noticed the container keeps getting reset. Not sure why. I must be calling `/init-course` somewhere in the frontend too many times. I'll have to investigate tomorrow.

**logged:** 45 min @ 11:25  
**feeling:** worried about how much more work there is left, tired

## 2024/15/11

### Notes

Last night I was thinking about how poor the performance of this setup is and how the UX is terrible.

Another concern, after reading about what happened to another SAAS who was giving stuff away for free was how to get people to try and like codeinteractive without it occurring a big cost for me. I would have to be able to run C# in the browser, and it would have to be a simple tutorial. Maybe a blazor webassembly runtime? I'll have to think about that later.

I was also thinking about ditching the whole code-server thing, but decided to try and make things work as good as possible with what I already have first so I can start getting some user feedback.

I was also thinking about the way courses are set up, and how I force apply changes on each step. Would users mind if their code is overwritten by the course code? Could I save their changes and let them evolve their code through time? I did some digging and the best way to do that seems to be with patch files:

```bash
# save your working copy changes
git diff > some.patch

# re-apply it later
git apply some.patch
```

Okay, back to work. Time to figure out why the container keeps getting reset.

That was quick. The reason is that change-step gets called every time the page rerenders, and that happens when I make changes to the frontend code and Next rerenders, so that's a non issue.

Next up, I need to hide unnecessary files like bin and obj directories from the file explorer view.

Now, I'll try to clean up the view more, removing the timeline, open editors and other unnecessary things from the code-server ui

I cleaned up everything except the timeline and outline. Looks good enough though, so I'll leave it be.

I hid obj, bin, and some other stuff from the explorer, and now it's looking pretty nice.

Seems like im calling /change-step before the environment is ready. I will have to add a check on the frontend that waits for /init-course to finish before calling anything else.

I just noticed this in the log output:

```
2024-11-15T22:39:36.373663400Z [22:39:36] [File Watcher (parcel)] Watcher restarts because watched path got created again (path: /tmp/rokokovac98/testing-in-dotnet)
```

Am I deleting the directory every time i set up the environment? I should probably not be doing that.

I removed the deleting of the directory and reloading the page seems to be much faster.

I spent a lot of time refactoring the code to try and fix the errors caused by calling /change-step before the environment is ready, but I don't think I've achieved much. All the setup code is now being called sequentially from the client, but I can still see some errors popping up. I guess I'm too tired to think about this now.

I've also spent a lot of time trying to resolve the tests taking too much to run for the first time. The first restore takes about 25 seconds. I added a dummy csproj with all dependencies, and I run a dotnet restore as soon as the course is started. This way, by the time the user starts their tests, hopefully, the restore will have finished. The nugets are cached and shared, so as long as they take more than 25 seconds to get to stage that can run tests, we're good. At least that's the idea.

However, while making many of these changes, I've messed something up. Now I'm too tired to figure out what's wrong, so I'll leave that for tomorrow.

Time to go to sleep (should've gone 2 hours ago).

### Info

**logged:** 5h @ 02:00  
**feeling:** dead tired, happy that it's starting to look polished

## 2024/16/11

### Notes

Not sure how much time I'll have today. Hopefully plenty.

Looking at what I did yesterday, I think I'll just revert it all back. I shouldn't be calling init methods from the client. I need to figure out a way to make smooth and fast loading work while calling these server-side.

I reverted a bunch of things and fixed the dotnet restore. It seems good enough for now. I shouldn't be wasting so much time polishing when the rest of the website isn't nearly ready, so I'll move to actual content now.

I'm thinking about what would be enough content for an MVP.

Not sure yet, but I'll definitely finish the unit testing course.

Don't feel like working anymore so I'll call it a day

### Info

**logged:** 4h @ 14:00
**feeling:** worried about which courses I need for MVP

## 2024/17/11

### Notes

Don't feel like working today either so I'm gonna do the bare minimum.

Before I continue writing more tutorials, I should write a parser that converts regular markdown into react. That way, I can more easily manage these, but it also makes it easier to delegate writing these to someone else, perhaps even some kind of AI tool.

Doing this requires me to refactor the whole tutorial runner as it's currently a client component.

Haven't managed to finish today, I'm calling it a day.

### Info

**logged:** 30min @ 23:30
**feeling:** tired, a bit burnt out

## 2024/18/11

### Notes

Not feeling like working, another bare minimum session today.

I lost most of my time dealing with a bullshit error. This is because webstorm seems to be oblivious to obvious errors that vscode has no issue picking up. I'll have to fix that, as I still prefer webstorm by every other metric.

Anyways, I fixed the build errors, but that left me no time to finish the markdown parser. Maybe tomorrow.

### Info

**logged:** 30min @ 23:50
**feeling:** tired

## 2024/19/11

### Notes

I'll try to finish the markdown parser today.

In the middle of refactoring to make the parser work, I realized I'll need to rewrite the way I switch chapters and parts and move it it to url parameters, so that's what I'm researching now.

Looks like I'll be needing dynamic routes, but it seems like too much work so I'll set up the parser first.

I can't get the file to load, it says it's missing, but it's clearly not. Very infuriating. I'll continue tomorrow.

### Info

**logged:** 30min @ 23:30
**feeling:** irritated

## 2024/20/11

### Notes

Let's try and get this file to load.

Figured it out after trying multiple solutions to a problem I didn't have and getting mad at two different ai chatbots. My path was missing /src/.

Moving on, I can now load the file and render it on a page. Now I need to actually parse the markdown to html.

Ran out of time though, so I'll leave that for tomorrow

### Info

**logged:** 30min @ 23:00
**feeling:** content

## 2024/21/11

### Notes

No time today and I'm absolutely exhausted, so I'll do a quick session before bed.

Let's try and parse this markdown into html.

I've parsed it and displayed it as html. Now I need to set it up to use custom components for markdown elements.

Ok, it now looks exactly the same as before, while being written completely in markdown. Pretty nice. Now, I have to convert all the existing components to markdown.

I'll do that tomorrow, as I've run out of time.

### Info

**logged:** 30min @ 23:50  
**feeling:** happy with progress

## 2024/22/11

### Notes

Started much earlier today and have some time to spare, so I hope to put in a few productive hours.

I've converted all the components to markdown, now I need to figure out how to load these most efficiently.

I definitely need to contain the chapter and step info in the url, but I don't want to refresh the whole page each time I change a step.

I've reverted the whole tutorial runner component to client-side and I've set up an endpoint that returns parsed markdown files. I can now change steps and chapters and everything displays as expected.

I will now set up the route to change whenever a step does.

That was much easier than expected, it was just a few lines of code. On every step or chapter change, the url updates as well. When the page is refreshed, it loads the chapter and the part from the query params.

I think I'm finally ready to start focusing on content.

Tomorrow is Saturday and I I'll hopefully be able to put at least 4 hours in. Looking forward to it.

### Info

**logged:** 3.5h @ 01:10

**feeling:** extremely excited to start working on content

## 2024/23/11

### Notes

I started the day by fixing some low hanging fruit bugs that I discovered when refreshing the page.

I'll now focus on the content. I need to turn my testing in .net ebook into chapters and parts. Maybe there's a PDF to markdown converter to start off.

I seem to be wasting time with ChatGPT here. I think I can do this much faster manually, so I'll switch to that approach instead.

I started rewriting these and adding "exercises" on each step. I think I'm halfway there,

### Info

**logged:** 2h @ 1:50  
**feeling:**

## 2024/24/11

### Notes

Short session today. I really shoulnd't be doing this now, but I'm looking at inspiration on how to make the site prettier.

I'm thinking of commissioning the logo, as the temporary one is really a pain to look at.

I've commissioned the logo with the guy on fiverr who made the wcenzije logo. I hope it will turn out alright.

No coding work done today, but that's fine.

### Info

**logged:** 1h @ 12:40
**feeling:** excited for the logo

## 2024/25/11

### Notes

The logo is finished and I'm very excited to set it up. It's blue and I love the design, but I've asked the guy to make an orange and green version just in case.

I've added the new logo and favicon. Looks really nice.

I also added the night theme, but the logo sometimes resolves correctly, and sometimes not. I'll have to look into it.

### Info

**logged:** 2h 15min @ 00:30
**feeling:** happy with the new logo

## 2024/26/11

### Notes

Did some more work yesterday, couldn't resist, so I updated the notes. I'll be doing more design related stuff, as it's really fun.

I don't like the tutorials page, as I've filled it with crap. I'll redo it to include only the currently available tutorial, and a nice, simple ui.

I played around with it and now it looks pretty good, I think. I fixed the navbar too, as it was broken on mobile.

I'll try and fix some other style things that have been bothering me.

Done. I've fixed all the little style bugs that have been bothering me for a long time. Shouldn't really be spending so much time on style so early on, but I had a lot of fun.

### Info

**logged:** 3.5h @ 22:00  
**feeling:** happy with how the site looks and feels

## 2024/27/11

### Notes

really tired today, doing the bare minimum. Going to continue writing the chapters.

I did my best, but I'm so fried I barely did anything. Hopefully tomorrow will be better.

### Info

**logged:** 30 min @ 23:45
**feeling:** headache, fried, extremely exhausted

## 2024/28/11

### Notes

Today, I was thinking about how I'm going to monetize this project. It's going to be pretty hard to keep this running for free users without figuring out a less expensive way to run the code.

I was thinking, maybe I could create simpler tutorials that can be run inside the browser?

Today, I showed this to my coworker. He tried signing up and was redirected to a 404. He tried running tests in the dark theme, but the loading spinner was invisible. He also commented the test runner was pretty slow.

This is what worries me the most, apart from the lack of content, that the ux isn't going to be good enough to keep people interested.

I got a little bit carried away daydreaming about the launch and created the LinkedIn page. Lol.

I find myself daydreaming about bigger picture stuff while I havent't finished a single tutorial and haven't had a single user yet. I should really focus on getting this thing into a state where someone can use it and provide feedback.

The steps on the UI aren't updating when chapter changes. Time to fix that.

Done.

I need to finish this one god damn tutorial. It needs to be done this week. Not today though, time for bed.

### Info

**logged:** 45 min @ 23:20  
**feeling:** excited for the future, but worried about how I'm going to make the ux good

## 2024/29/11

### Notes

Time to put some work into finishing the unit testing tutorial.

While doing this, I thought of an idea of how I'm going to create more valuable courses. I'm going to have the students build a rest api, and I'm going to run api tests agains them to verify they've done that. We're going to cover validation, proper rest responses, GET/PUT/POST/PATCH, setting up openapi, and so on.

This is taking much longer than I anticipated, and I'm just copying and formatting code from the PDF. I'm going to have to figure out how to do this faster.

I finished writing parts of chapter 2, but without all exercises and without the branches. I think writing it this way is the most productive, and later I can do a second pass and set up branches and exercises as I'm verifying the overall flow.

Enough for today, though. A decent session.

### Info

**logged:** 1h 45min @ 22:30  
**feeling:** excited, worried

## 2024/30/11

### Notes

Short session today, I'll work on writing out the chapters.

Finished a few parts of chapter 3. This process is very boring and going extremely slow.

### Info

**logged:** 45min @ 23:50
**feeling:** tired

## 2024/01/12

### Notes

Really don't feel like working today, doing the bare minimum.

I finished writing the chapter 3 and 4. Some exercises are missing, but I'll fill that out once I start writing code for branches.

### Info

**logged:** 30min @ 20:45
**feeling:** burnt out

## 2024/02/12

### Notes

Another bare minimum session today. I feel better than yesterday, but still don't feel like working.

I finished chapter 5, but I'm too tired to think about the exercises.

### Info

**logged:** 30min @ 23:35
**feeling:** tired, burnt out

## 2024/03/12

### Notes

Still burnt out, don't feel like working at all.

I started clicking through the created chapters to see if it feels right.

Doesn't work at all currently, so I'm fixing the bugs. Didn't manage to finish today.

### Info

**logged:** 30min @ 21:30  
**feeling:** still burnt out

## 2024/04/12

### Notes

I'm going to try and finish what I started yesterday.

I'm stuck on some nextjs or react bullshit. The button doesn't work, and there are no errors to check why.

Turns out I was using the same open state for both selectors after refactoring.

I fixed that, as well as some other bugs, and now I can change chapters and steps and they display as expected.

I can see that some parts don't render code properly, but I'll leave that for tomorrow.

### Info

**logged:** 40min @ 22:10
**feeling:** better than yesterday, happy to see progress

## 2024/09/12

### Notes

Well, it was bound to happen. I overworked myself and burnt out completely, so I was forced to take a break. I guess a year of two jobs and almost no vacation will do that to you.

Doesn't matter, I'm picking myself up and starting again one day at a time.

I'm feeling really bad about how the app is performing, but I'll have to gather strength not to redo it and focus on content instead so I can get some users.

I'm setting up the code for the steps. Today, I got to 2.6.

### Info

**logged:** 1h 45min @ 00:36  
**feeling:** hopeful, happy to be working again

## 2024/10/12

### Notes

Short session today, I'm extremely exhausted.

I was daydreaming today about launching this thing. I listened to an Indie Hackers podcast episode about boot.dev that inspired me years ago.

Finished chapter 2 today. Started working on chapter 3, finished step 1 and 2.

### Info

**logged:** 30 min @ 23:55
**feeling:** tired, dreaming about release

## 2024/11/12

### Notes

Not much time today, so I'll do a short session.

Looks like step changing doesn't work. I can see this in the logs:

```
2024/12/11 22:19:38 Failed to execute command: [git checkout -f 3.3]
exit status 1
```

That doesn't tell me anything. I need to improve my logging so I can figure out what's going on.

I fixed the logging and now I can see the output. Looks like the branch simply didn't exit. I should be doing a fetch when I first load a course to fix this.

I added a fetch in the course setup handler and that will hopefully fix the issue in the future.

That's it for today though, unfortunately no new content added.

### Info

**logged:** 30 min @ 23:45
**feeling:** happy with slow but steady progress

## 2024/12/12

### Notes

Today I finished a couple more chapters. Right now I'm at 4.2, which is pretty close to finishing. I'm excited. Hopefully this weekend I get to start polishing the whole thing.

### Info

**logged:** 45 min @ 23:55  
**feeling:** excited

## 2024/14/12

### Notes

Unfortunately, yesterday I had no time so no work was done. Today, I will do a bare minimum session.

Today I finished chapter 4. Hopefully tomorrow I can FINALLY find some time to finish this.

### Info

**logged:** 30 min @ 23:45  
**feeling:** disappointed in myself

## 2024/15/12

### Notes

Read about some scary hacking stories last night, which got me thinking about the security of what I'm doing here. I decided not to think about it too much at this stage, but the fact is, anyone can currently run any arbitrary code in any of my containers. Should I be thinking about the implications of that more at this stage?

Anyways, I'm continuing today with the tutorial code and refining the content.

I finished the 4th chapter but I'm so sick of writing these that I'll take a break.

I will assume I finished and try to smooth out the user experience. I will start from registration and choosing a course to writing code and running tests

Issues found:

- [x] redirect doesn't work after register
  - fixed, redirects to /tutorials
- [ ] i should be able to log in with 3rd party providers, lets say github and google for now
- [x] hitting the start button doesn't give any feedback that that it's loading
  - fixed, set up a spinner loading indicator
- [x] the spinner on the "run tests" button is barely visible on the dark theme
  - fixed
- [x] the same button can be spammed while loading
  - fixed
- [x] the container for a new user doesn't work in production, 502
  - the cpu load and disk capacity are at 100%
  - this spike started 4 days ago, shot up from 25% to 100% and stayed that way. I hope it wasn't any malicious activity.
  - seems like my disk simply got filled up over time
  - restarting and cleaning up space fixed the issue
- [ ] i think there should be some kind of an overview screen, instead of jumping straight into the tutorial material
- [ ] switching steps doesn't change opened files
  - this must be the old issue that I found a github issue for earlier
- [ ] running tests doesn't seem to work.
  - I can't figure out why, but I can see that the handler is being hit. I should really improve my logging.

Got some work done today, but still haven't finished the full content. I will pause it for now and focus on getting the platform to a usable state.

### Info

**logged:** 3h @ 00:20
**feeling:** happy about progress

## 2024/16/12

### Notes

Tried again today, same problem with 502. Not sure what the hell is going on.

I've decided to bite the bullet and upgrade to a better VM. I'm going with:

- 2 vCPUs
- 8 GB
- 100 GB
- 5 TB
- $42/mo

I'm still getting the 502. Seems like the start endpoint isn't getting called. Not sure when this stopped working, but I'm very confused.

I did a bunch of stuff, but ultimately no code changes, and it works now. No idea why. Very frustrating.

The test running seems to be broken though, as sometimes I get 500 response for no obvious reason.

I do see this, though: `Failed to execute command: signal: killed`. Makes me wonder, is something killing the execution of the command before it finishes?

When running the chapter 2, I get this:

`/usr/share/dotnet/sdk/8.0.403/NuGet.targets(465,5): error MSB3202: The project file "/tmp/tsetasdtasdt/testing-in-dotnet/Shop.Tests/Shop.Tests.csproj" was not found. [/tmp/tsetasdtasdt/testing-in-dotnet/Shop.sln]`

Seems like the whole idea of just running dotnet test inside the directory will not work. I will need to explore how dotnet test decides which projects to restore and see how to make it work for my use case.

The performance seems to be great though (when it works). I hope I can sustain this with more users.

### Info

**logged:** 1h 30min @ 01:00
**feeling:** tired but happy to see the performance improvements

## 2024/18/12

### Notes

Yesterday, I had literally no free time, so I couldn't put in even the bare minimum. Today, I'll do a very short session.

Checking up on the production VM, the idle code-server containers seem to be taking up 100 MB of RAM each. I'll have to make them shut down after a while, but that's not an issue yet.

Seems like the chapter 2 bug was simply there not being a test project in step 2.1, so no issue there. I'll just disable running tests on that step.

When compilation fails, users are not shown any feedback. Maybe I should install the C# extension on code-server?

It would be great if I could stream the output of the command and display it in real time.

For now, I added a simple display of the output.

### Info

**logged:** 1h 30min @ 01:00
**feeling:** tired

## 2024/19/12

### Notes

Had a chat with some of my buddies today about the machine I got, and they told me about a significantly cheaper hosting company (3x cheaper), so I'll look into that. https://www.hetzner.com/cloud/

Just checked the website, and for about the same price, I can get the following configuration:

- Intel Core i7-6700
- 2x SSD M.2 NVMe 512 GB
- 4x RAM 16384 MB DDR4

I got so excited I bought it instantly. I can do everything I would ever want with this machine. I'm very excited to learn how to set up grafana, loki, and maybe a kubernetes cluster. We'll see.

I figured out why the commands are getting killed. It's because they're running out of ram.

Turns out, swap wasn't being utilized because you need to actually enable and initialize swap memory. TIL. I will increase the amount of ram to 600 MB anyways.

Next up, I need to:

- fix the file not changing bug
- add google/github logins
- set up the c# extension

Sometime, maybe this weekend, I can migrate to hetzner and shut the DigitalOcean VM down.

My email is getting really messy and I need to organize and group code interactive stuff. I'll also soon start sending marketing emails, so I got an email set up: roko@codeinteractive.dev. Very exciting.

I've created the GitHub organization. I need it for the auth. Unfortunately, CodeInteractive is taken, so I'm going with codeinteractive.dev.

I set it up inside supabase, but no time to set up the ui today.

### Info

**logged:** 3.5h @ 3:00  
**feeling:** tired, very excited

## 2024/20/12

### Notes

I'm gonna try to finish the GitHub and Google logins today.

I finished setting up the logins and improved the auth pages style a little.

I spent some time looking at Boot.dev again. My tutorial feels boring and not really rewarding. I need to add more effects and sense of progression to it.

I spent some time setting up the C# extension, but didn't finish.

I'm also thinking about the next course, which one should it be? Topic for tomorrow.

### Info

**logged:** 4h @ 00:19  
**feeling:** excited

## 2024/21/12

### Notes

I'm writing this at 02:30, I suddenly got some ideas for courses.

- tutorials
  - integration testing (learn how to ensure your database queries stay correct)
  - rest apis (learn how to build restful apis)
  - entity framework (learn how to store and query data)
  - message buses (learn how to send and consume messages )
  - SignalR (learn how to add real time communication to your apps)
  - background jobs with Hangfire (learn how to schedule, batch and process jobs in the background)
  - logging and monitoring (make your apps visible )
  - multitenancy
- projects
  - chat app
  - online quiz platform
  - blog engine (building a markdown powered blog website)
  - social media platform
  - api gateway (provide challenges for routing to a running test instance)
  - task management tool (project management app with task assignments, due dates, and notifications)
  - various clones (twitter clone, facebook clone, reddit clone, instagram clone, etc)

I'm going to have all of these listed, and the ones that are not ready will be able to be upvoted. I will show the most upvoted ones upper.

I will create a features page with all of these, as well as short gifs of nice effects in the interactive tutorials (to be developed).

Okay, it's morning now (10:30) and I'm ready to actually start working.

I'm going to start working right away on setting up the C# extension.

I can see that we get a lot of errors when running dotnet restore, and it seems to be kinda slow. Maybe we can run the tests without it?

I've installed the extension but it takes a long time to load. I can see an error though, and it seems to be downloading the language server only when it detects C# code.

`Cannot load Razor language server because the directory was not found: '/root/.local/share/code-server/extensions/muhammad-sammy.csharp-2.55.28/.razoromnisharp'`

If I can preload this in docker build time, maybe I can fix the issue?

Tried for some time but gave up in the end. I can't find where these are actually installed, or where they're downloaded from. I tried building it from source, but no luck.

I can also see that there are errors in the editor. This is fixed by running dotnet restore.

I will ignore these problems for now and deploy this as is. Now, I will try to fix the old issue with code-server not being able to change open files.

Done. I have also added some more config, like disabling telemetry, welcome message and opening the last file (this was causing issues)

I will work on the content a little now to finish this course.

After that, I need to figure out how to make doing the course more enjoyable.

I also need to set up email confirmations to prevent abuse (maybe too soon for this?)

I finished chapter 5.

Chapter 6 is about FluentAssertions, and I think it's a bit silly, so I won't do it for now. This makes the course complete.

Tomorrow, I should start working on:

- upcoming courses list,
- making the course feel more satisfying
- the value proposition/copy/features page

I'm calling it a day earlier than expected, as I got a cold and I'm not feeling very well.

Once the site looks presentable and feature complete, I'll switch focus to marketing and trying to get feedback.

### Info

**logged:** 8h @ 22:30  
**feeling:** satisfied with progress, excited

## 2024/22/12

### Notes

Today, I'll start on making the course more satisfying. I have some ideas from looking at how boot.dev does it and brainstorming.

I'll start by changing the run tests button to "Submit". Each step will have a condition to be met when submitting

This took me almost the whole day, but I've managed to implement the concept of step completion. I can now set completion conditions on each step, and configure separately whether the tests can be run or not.

I will now add a toast that displays the error message or congratulations text on submission.

Done. I modified the style of the buttons a little, so that the user is invited to press the button I want them to press. For example, if they haven't submitted yet, the Submit button is primary, and the next is outlined. After a successful submission, they're the other way around. I also moved the buttons to be above the editor because the toast was getting in the way. But now that I've moved them, I can see that they should've been here all along. With all these changes, it looks so much better and feels so much more satisfying to use.

Next up:

- confetti on successful submission
- ensure all step conditions are correct
- replace "Next" with "Next lesson" or "Chapter x: x x x" if it's the last step.
- a tooltip that displays when hovering over the disabled "Next" button and explains to the user they need to submit first
- fix wrong step loading on refresh

Out of all these, I only finished all the step conditions. It took a tremendeous amount of time as I wrestled with regex and thinking of how to implement checks for every step.

Today I've put in about 12 hours of work, so tomorrow I'll probably take a break.

### Info

**logged:** 12h @ 01:50  
**feeling:** extremely fried, braindead

## 2024/23/12

### Notes

I have little time todays so I'll use it to do some light work.

Just ran across this post on LinkedIn: https://www.linkedin.com/posts/farzanmaghami_startuplife-buildinginpublic-saas-activity-7276833600627482624-4Xrn?utm_source=share&utm_medium=member_desktop

It got me thinking about my website's mobile experience. I will definitely need to get that sorted out because most people are probably going to open the site on mobile first, and only then decide if it's worth opening on their PC. Ideally, it should be able to sell them on the idea without them ever running the editor themselves.

I just tried going through the course in production, and it fails with 500 when i run step 3.3

I also noticed the run-cmd request is being made twice when submit is clicked.

I've figured out why the request was returning 500. It's because I've made errors return 200, but haven't yet pushed or redeployed that new container version. This shows a clear need for a better release process when it comes to user containers. I need to be able to push them automatically, as well as force container updates when a new version is released.

I also noticed the failed tests arent nicely displayed, but raw output is displayed instead.

So, just to keep in mind, once I have some time for more infra work:

- migrate to hetzner
- improve logging
  - make go logs structured
  - make nginx logs structured and in the same format as go logs
- add loki/grafana?
- set up alerting?

Not now though, as there are more important things to do.

I added the confetti on successful submit. Looks pretty nice, I think.

Today I worked for an hour in the morning, and 30 minutes before bed. More than I thought I would.

1h @ 13:15

### Info

**logged:** 1h 30min @ 13:00  
**feeling:** excited about finishing soon

## 2024/24/12

### Notes

Not sure how much time I'll have today, but I hope I can finish the ui improvements I decided to do two days ago.

- replace "Next" with "Next lesson" or "Chapter x: x x x" if it's the last step.
  - done
- a tooltip that displays when hovering over the disabled "Next" button and explains to the user they need to submit first
  - done. Not sure I like it, though, but I'll leave it for now
- fix wrong step loading on refresh
  - done

Now to tackle the issues discovered yesterday

- failed tests not displaying nicely, raw output shown
- run cmd called twice on submit

When I submit and something goes wrong, the submit button just keeps spinning. I should display a user friendly message and enable the button again.

I need to move my whole validation logic to the driver backend for the failed tests to work. The way I've been doing it (regex) is just not working, so I need to use structured output. To use structure output, I need to write to a file. So, I'm going to do the following

- new endpoint POST submit/test

  - request
    - checks[]
      - type (TestPasses, OutputContains, FileContains)
      - value
      - message
      - file (for FileContains types)
  - response
    - failedChecks[]
      - type (TestPasses, OutputContains, InputContains)
      - value
      - message
    - TestOutput (xml format)

- does the following:

  - performs input checks
  - if pre-run checks fail, returns early
  - runs dotnet test -l "trx;logfilename=/tmp/results.trx"
  - reads file, deletes file
  - performs TestPasses check and Output checks
  - returns result

I had to rip everything apart, I did so many changes I no longer know what I'm doing, spent the whole day coding.

I got it to work, finally, I also don't have the time to test all chapters thoroughly, I expect there to be more issues, especially at the regex part (which I also completely redesigned).

The step that requires the tests to fail doesn't work now, so I'll tackle that later.

So basically I spent the whole day to end up with less working features than I started with. NOT happy at all.

Tomorrow is Christmas, and my fiance is going to lose her shit if I touch the computer, so I probably won't be doing any work.

### Info

**logged:** 11h @ 00:45
**feeling:** frustrated

## 2024/26/12

### Notes

Yesterday I didn't do anything as promised, but today I hope to put in a full day's work.
he
Along with finishing what I started 2 days ago, I would like to make the code editor resizable, as it's obvious to me now that it's a UX pain point.
https://ui.shadcn.com/docs/components/resizable

Finally finished, everything seems to be working now. In total, over 12 hours spent on this. Not sure if it's worth it.

I got stuck the other day when trying to recreate orchestrator, so I took some time to write down the documentation describing how Code Server is currently deployed. There are quite a few gotchas and I don't want to waste time researching everything once I start migrating to Hetzner.

Now to tacke the resizing.

Finally done with resizing, but spent too much time wrestling with css and I'm not even happy with the result. The Submit button now feels out of place if the editor is resized. Fuck it, it's good enough.

I'm going to take a bigger break. After the break, I will focus on:

- upcoming courses list,
- the value proposition/copy/features page

Back from the break, thinking about how to improve the landing page. I would definitely like a better video, as the placeholder one is too long and does a poor job of capturing the viewers' engagement.

While searching for video recording software, I stumbled upon https://screen.studio/

I absolutely LOVE the landing page. I need to copy it for Code Interactive. The software is off the limits though, as it's too expensive and for mac only.

I'm working on a rough draft of the landing page copy:

- section

  - Title: Interactive .NET Tutorials
  - Subtitle: Learn .NET the fun, addictive way with hands-on interactive tutorials.
  - video of a short demo

- section

  - Title: Stay motivated by tracking your progress
  - progress tracking, scores, leaderboards, etc

- section

  - Title: Learn everything from basic concepts to advanced patterns
  - a list of tutorials

- section

  - Title: Study the fundamentals .NET builds upon
  - a list of fundamentals like backend communication patterns

- section
  - Title: build real life projects
  - a list of example projects

I'll have to start joining some Discord groups for C# learning to get some insights into what people want to learn, and maybe get some first customers. This is what I came up with for the introduction message:

Hi. I'm Roko. I'm a senior .NET engineer trying to make learning .NET fun through gamified tutorials. I'm here to learn about the struggles of people who want to learn C# and .NET. Feel free to contact me if you would love to share yours :grinning:

Did some digging around on Discord. Learned that people in the US pay 12k for basically video courses, and that there's a huge bootcamp market. This seems like good news for me.

Anyways, did some more brainstorming but I'm too tired to think of anything, so I'm calling it a day.

### Info

**logged:** 11h @ 01:40  
**feeling:** tired, excited to continue tomorrow

## 2024/27/12

### Notes

Unfortunately, didn't have much time to work today. Just started at 20:30, thinking about some recording solutions.

As I was trying to record the demo, I realized the regex for chapter 3 wasn't working. Getting really tired of fixing the same things over and over again.

I looked around for other recording solutions, as Canvid doesn't seem to be working. No luck. I'm too tired and have some other things to do, so I'm calling it a day.

### Info

**logged:** 1h @ 22:20  
**feeling:** defeated

## 2024/28/12

### Notes

While laying in bed yesterday and looking around, I came across Cursorful. Looks amazing. I'll give it a try.

Cursorful looks amazing! This is exactly what I need. I'm so excited. It doesn't yet support cropping, but I can easily do that with other tools.

Before launching, I should

- move PostHog to a separate account so I can track metrics better
- add a feedback button like on https://v0.dev/chat/0tBpdLctFGf so i can collect feedback easier

As I was trying to record the demo, I realized the editor looks like shit. I'm going to try and improve it.

Made a lot of changes and things are looking much better! Time to work on the landing page demos.

I created a small demo for the landing page. It looks amazing. I'm so happy. Now I need to compress it to a reasonable size (its 34 MB at the moment).

I've brought it down to 2.3 MB but it still seems too much. I'll leave it for now and focus on the rest of the page.

Did a lot of work today, and I'm really happy with how the landing page is coming along.

### Info

**logged:** 9h @ 20:00  
**feeling:** very happy

## 2024/29/12

### Notes

Woke up really tired, but I'll still try to finish the landing page today.

Finally finished the landing page, the copy and the videos after 8 hours of not the most focused work.

Pre-launch checklist:

- migrate to hetzner
- move PostHog to a separate account so I can track metrics better
- add a feedback button like on https://v0.dev so i can collect feedback easier
  - added both button to both editor navbar and footer of the landing page
- add a beta tag and pricing?
  - added beta tag

Managed to get a lot of work done today but I still need to migrate to Hetzner before publishing.

I hope I will finish that tommorrow in time for the New Year.

### Info

**logged:** 10h @ 22:00  
**feeling:** exhausted

## 2024/30/12

### Notes

Very eager to finish today.

Let's start with PostHog.

I've set up the new account and updated the sdk. Looks good.

Now, the hard part. I will start by setting up an instance on Hetzner that works, and then when I'm absolutely sure it does I'm going to reroute the DNS.

Checklist:

- set up a working instance on Hetzner VM
  - done
- reroute backend DNS
  - done

I've migrated everything and it seems to be working fine. I will delete the digitalocean droplet now and we should be set.

Done. I'll add a small text on the tutorials page asking for feedback on which tutorials to make next.

After that, I'll start sharing it. For now, I'll just send an email to my subscribers and post it on linkedin

Done. I've added a small subtitle saying "new tutorials coming soon" and a button saying "Request tutorial". Hopefully i get some nice feedback here.

I will now share it on linkedin and my mailing list.

Done.

In the first 20 minutes, I can see from PostHog that people leave if they have to log in. That's fine I guess? Probably means they are not that interested.

In the next few days, I will monitor the server to make sure nothing breaks and look at session replays on PostHog to learn about how people use the app.

I have some errands to run and some obligations later, so I'll leave it be for now. I'll periodically check the status on my phone throughout the day, but won't be making any changes.

### Info

**logged:** 5h @ 15:30
**feeling:** relieved

## 2024/31/12

### Notes

It's time to focus on marketing and getting this thing to people. I won't work too much, but I'll start by adding links from my blog.

I've added links to my articles. Not sure if this will help much, but we'll see.

With that I'll call it a day.

### Info

**logged:** 1h @ 12:00  
**feeling:** worried about how I'm going to market this

## 2024/01/02

### Notes

Yesterday I took a break and today I'll think about how to generate some traffic and collect feedback.

I took a look at PostHog. Not much traffic, maybe 20 users clicked through at best. Almost all of them seem to leave as soon as they're prompted with the login screen. Should I set up a demo that doesn't require logging in? I don't think that's feasible with the "one vm per user" setup i have going on right now. Maybe I can try and figure out how to run dotnet in the browser? I know it's possible, but it will probably take a ton of time to get going. Maybe just have the content available without the code editor, and display the login button instead?

Anyways, let's focus on generating more traffic. I shoud start by posting on reddit.

I searched for "boot.dev for dotnet" and found a few posts.
I also noticed boot.dev has a lot of articles posted on their website. Maybe I should repost my popular medium articles on codeinteractive.dev?

I think I should be building this in public. I have an idea of posting these daily updates on my personal page, and weekly summaries on linkedin. Maybe that can generate some traffic? People like seeing others fail (lmao), so maybe that's an idea? Watch me struggle as I try to build a product?

I submitted 2 comments and one post, but most subreddits I checked out have a rule against advertising.

Today's efforts weren't that fruitful. I spent most of the time brainstorming and aimlessly looking around. But I think making this diary public and having the content available without logging in are good ideas. I'll iterate on that more tomorrow.

### Info

**logged:** 2h @ 11:50  
**feeling:** lost, no idea what im doing
