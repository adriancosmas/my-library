// Tags that name an operating system. The sidebar lists them in an OS menu, not under Categories.
const OS_TAGS = ["android", "ios", "windows", "linux", "mac", "macos"]

export const isOsTag = (tag: string) => OS_TAGS.includes(tag.toLowerCase())
