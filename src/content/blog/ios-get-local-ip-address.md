---
title: "iOS 获取本地设备 IP 地址"
date: 2013-11-14T08:17:05Z
description: "记录在 iOS 中通过 getifaddrs 与 inet_ntoa 遍历网络接口并获取设备 Wi-Fi（en0）本地 IPv4 地址的 Objective-C 实现代码。"
category: "技术"
tags: ["iOS", "Objective-C"]
legacyPath: "/2013/11/14/iOS-获取本地设备IP地址/"
draft: false
---

通过 `<ifaddrs.h>` 与 `<arpa/inet.h>` 遍历本机网络接口链表，可读取 iOS 设备 Wi-Fi 接口（`en0`）对应的本地 IPv4 地址：

```objc
#import <ifaddrs.h>
#import <arpa/inet.h>

// Get IP Address
- (NSString *)getIPAddress {
    NSString *address = @"error";
    struct ifaddrs *interfaces = NULL;
    struct ifaddrs *temp_addr = NULL;
    int success = 0;

    // Retrieve the current interfaces - returns 0 on success
    success = getifaddrs(&interfaces);
    if (success == 0) {
        // Loop through linked list of interfaces
        temp_addr = interfaces;
        while (temp_addr != NULL) {
            if (temp_addr->ifa_addr->sa_family == AF_INET) {
                // Check if interface is en0 which is the wifi connection on the iPhone
                if ([[NSString stringWithUTF8String:temp_addr->ifa_name] isEqualToString:@"en0"]) {
                    // Get NSString from C String
                    address = [NSString stringWithUTF8String:inet_ntoa(((struct sockaddr_in *)temp_addr->ifa_addr)->sin_addr)];
                }
            }
            temp_addr = temp_addr->ifa_next;
        }
    }

    // Free memory
    freeifaddrs(interfaces);
    return address;
}
```
