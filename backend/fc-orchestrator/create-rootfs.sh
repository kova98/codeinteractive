#!/bin/bash

rootFsMount=/tmp/rootfs
outputFolder=/output

sourceContainerImageName=${1}
outputImageFilename=${2:-image.ext4}
imageFile=${outputFolder}/${outputImageFilename}

function prepareOutputFolder() {
    mkdir -p ${outputFolder}
    rm -rf ${imageFile}
}

function createEmptyImage() {
    echo "Creating rootfs image as ${imageFile}"

    # Truncate the image file to desired size
    truncate -s 5G ${imageFile}

    # Make image file
    mkfs.ext4 ${imageFile}
}

function mountImage() {
    #Create temp mount directory
    rm -rf ${rootFsMount}
    mkdir ${rootFsMount}

    # Mount the image as a loop device (Virtual drive kind of)
    echo "Mounting rootfs image to ${rootFsMount}"
    mount -o loop ${imageFile} ${rootFsMount}
    
    # Check if mount succeeded
    if mountpoint -q ${rootFsMount}; then
        echo "Mounted ${imageFile} to ${rootFsMount}"
    else
        echo "Failed to mount ${imageFile}"
        exit 1
    fi
}

function unmountImage() {
    umount ${rootFsMount}
}

function createRootFsFromContainer() {
    containerImage=$1
    echo "Building rootfs from docker image: ${containerImage}"
    containerId=$(docker create ${containerImage})
    docker export ${containerId} > rootfs.tar
    
    # Check size of rootfs.tar
    echo "rootfs.tar size:"
    du -sh rootfs.tar

    # Extract rootfs.tar into mounted ext4 filesystem
    echo "Extracting rootfs.tar to ${rootFsMount}"
    tar -C ${rootFsMount} -xf rootfs.tar
    
    # Check contents of the rootFsMount
    echo "Contents of ${rootFsMount} after extracting rootfs.tar:"
    ls -l ${rootFsMount}

    # Ensure everything is written to disk
    sync
}

function checkImageFilesystem() {
    e2fsck -y -f ${imageFile}
}

function resizeImageToMinimumSize() {
    resize2fs -M ${imageFile} 
}

# Main script logic
prepareOutputFolder
createEmptyImage
mountImage
createRootFsFromContainer ${sourceContainerImageName}
unmountImage
checkImageFilesystem
resizeImageToMinimumSize

# Clean up
rm -f rootfs.tar
