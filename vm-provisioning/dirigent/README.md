# Dirigent

## Description
Dirigent is responsible for starting and stopping firecracker micro vm-s.

## Features

- can fetch user env
- can build filesystem containing:
  - all tutorial repos
  - full user env(fetched from remote storage)
- can run vms using linux kernel (embedded) and filesystem
- can stop vms on exit (cleanup)

## Glossary
- **env**: the folder in a digital ocean storage containing all user's code by course
- **vm**: stateless firecracker virtual machine. fetches all data on startup and receives code updates throughout its lifetime

the virtual machines will be used as an environment for an interactive c# tutorial. 
each step of the tutorial has its code, and the user should be able to edit it and run it. 
each time the user wants to run code, they call the endpoint with the changes 
they made to the code (only a few files can be changed, which is predefined for each step). 
then, the code is copied onto that user's virtual machine, 
and then a command is executed inside the virtual machine, 
a simple "dotnet test", and the output is sent back to the user (can we do this with a simple ssh?)

## Endpoints 

// updates user's code. uploads file by name to digital ocean storage
POST run-code
{
    user: string
    courseId: string,
    courseStep: int,
    changes: {fileName: string, content: string} []
}

let's not write any code yet, but focus on refining these feature descriptions. make it a markdown file 