---
title: "UIApplicationDelegate 启动选项介绍"
date: 2014-03-05T08:19:36Z
description: "介绍 iOS 应用入口 UIApplicationDelegate 中 launchOptions 字典的各类启动选项键值，包括 URL 跳转、远程与本地推送、位置事件、Newsstand 及蓝牙唤醒等场景。"
category: "技术"
tags: ["iOS"]
legacyPath: "/2014/03/05/UIApplicationDelegate-启动选项介绍/"
draft: false
---

> 注：本文写于 2014 年，文中涉及的部分 API（如 `UIAlertView`、`UILocalNotification`、Newsstand 等）在后续 iOS 版本中已调整或废弃，内容经整理润色后归档保留。

```objc
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
    // Override point for customization after application launch.
    return YES;
}

- (void)applicationWillResignActive:(UIApplication *)application
{
    // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
    // Use this method to pause ongoing tasks, disable timers, and throttle down OpenGL ES frame rates. Games should use this method to pause the game.
}

- (void)applicationDidEnterBackground:(UIApplication *)application
{
    // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
    // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
}

- (void)applicationWillEnterForeground:(UIApplication *)application
{
    // Called as part of the transition from the background to the inactive state; here you can undo many of the changes made on entering the background.
}

- (void)applicationDidBecomeActive:(UIApplication *)application
{
    // Restart any tasks that were paused (or not yet started) while the application was inactive. If the application was previously in the background, optionally refresh the user interface.
}

- (void)applicationWillTerminate:(UIApplication *)application
{
    // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
}
```

每个 iOS App 的入口都是：

```objc
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
```

当 App 启动完成、准备运行时，系统会调用它的这个代理方法。

一个 App 除了通过点击桌面图标启动外，还有一些其他的唤醒与调用方式。为了区分不同的启动方式，就需要用到 `launchOptions`。与 `userInfo` 字典类似，`-application:didFinishLaunchingWithOptions:` 可以通过 `launchOptions` 字典中的键（key）获取对应的启动信息。

## 通过 URL 启动

```objc
[[UIApplication sharedApplication] openURL:[NSURL URLWithString:@"app://..."]];
```

`http://` URL 会调用 Safari，`mailto:` URL 会打开邮箱，`tel:` URL 会拨打电话。

这种情况下，`launchOptions` 中包含的 key 为 `UIApplicationLaunchOptionsURLKey`。

App 通过 URL 被调用时，还可以携带一些系统提供的附加信息。当通过 `UIDocumentInteractionController` 或者 AirDrop 调用时，`launchOptions` 会包含以下字段：

- `UIApplicationLaunchOptionsSourceApplicationKey`：值为一个 `NSString`，表示调用当前 App 的来源应用的 Bundle ID。
- `UIApplicationLaunchOptionsAnnotationKey`：对应的值可以存储 property-list 对象。

```objc
NSURL *fileURL = [[NSBundle mainBundle] URLForResource:@"Document" withExtension:@"pdf"];
if (fileURL) {
    UIDocumentInteractionController *documentInteractionController =
        [UIDocumentInteractionController interactionControllerWithURL:fileURL];

    documentInteractionController.annotation = @{@"foo": @"bar"};
    [documentInteractionController setDelegate:self];
    [documentInteractionController presentPreviewAnimated:YES];
}
```

## 推送消息调用

### 远程推送

通过远程推送消息启动时，`launchOptions` 中会包含 `UIApplicationLaunchOptionsRemoteNotificationKey`：

```objc
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
    // ...

    if (launchOptions[UIApplicationLaunchOptionsRemoteNotificationKey]) {
        [self application:application didReceiveRemoteNotification:launchOptions[UIApplicationLaunchOptionsRemoteNotificationKey]];
    }

    return YES;
}
```

### 本地推送

通过本地推送启动时，`launchOptions` 中会包含 `UIApplicationLaunchOptionsLocalNotificationKey`：

```objc
@import AVFoundation;

@interface AppDelegate ()
@property (readwrite, nonatomic, assign) SystemSoundID localNotificationSound;
@end

- (void)application:(UIApplication *)application didReceiveLocalNotification:(UILocalNotification *)notification
{
    if (application.applicationState == UIApplicationStateActive) {
        UIAlertView *alertView = [[UIAlertView alloc] initWithTitle:notification.alertAction
                                                            message:notification.alertBody
                                                           delegate:nil
                                                  cancelButtonTitle:NSLocalizedString(@"OK", nil)
                                                  otherButtonTitles:nil];
        if (!self.localNotificationSound) {
            NSURL *soundURL = [[NSBundle mainBundle] URLForResource:@"Sosumi"
                                                      withExtension:@"wav"];
            AudioServicesCreateSystemSoundID((__bridge CFURLRef)soundURL, &_localNotificationSound);
        }
        AudioServicesPlaySystemSound(self.localNotificationSound);
        [alertView show];
    }
}

- (void)applicationWillTerminate:(UIApplication *)application
{
    if (self.localNotificationSound) {
        AudioServicesDisposeSystemSoundID(self.localNotificationSound);
    }
}
```

## 位置事件调用

当由手机位置变动唤醒 App 时，`launchOptions` 中会包含 `UIApplicationLaunchOptionsLocationKey`，其对应的值是一个包含布尔值的 `NSNumber`：

```objc
@import CoreLocation;

@interface AppDelegate () <CLLocationManagerDelegate>
@property (readwrite, nonatomic, strong) CLLocationManager *locationManager;
@end

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
    // ...
    if (![CLLocationManager locationServicesEnabled]) {
        [[[UIAlertView alloc] initWithTitle:NSLocalizedString(@"Location Services Disabled", nil)
                                    message:NSLocalizedString(@"You currently have all location services for this device disabled. If you proceed, you will be asked to confirm whether location services should be reenabled.", nil)
                                   delegate:nil
                          cancelButtonTitle:NSLocalizedString(@"OK", nil)
                          otherButtonTitles:nil] show];
    } else {
        self.locationManager = [[CLLocationManager alloc] init];
        self.locationManager.delegate = self;
        [self.locationManager startMonitoringSignificantLocationChanges];
    }

    if (launchOptions[UIApplicationLaunchOptionsLocationKey]) {
        [self.locationManager startUpdatingLocation];
    }

    return YES;
}
```

## Newsstand

`launchOptions` 中会包含 `UIApplicationLaunchOptionsNewsstandDownloadsKey`，用于提示有新的 Newsstand 内容可供下载。

## 蓝牙调用

iOS 7 中蓝牙分为中心设备（Central）与外围设备（Peripheral）主从关系，因此对应的 `launchOptions` key 有两种：

- `UIApplicationLaunchOptionsBluetoothCentralsKey`
- `UIApplicationLaunchOptionsBluetoothPeripheralsKey`

```objc
@import CoreBluetooth;

@interface AppDelegate () <CBCentralManagerDelegate>
@property (readwrite, nonatomic, strong) CBCentralManager *centralManager;
@end

self.centralManager = [[CBCentralManager alloc] initWithDelegate:self
                                                         queue:nil
                                                       options:@{
    CBCentralManagerOptionRestoreIdentifierKey: (launchOptions[UIApplicationLaunchOptionsBluetoothCentralsKey] ?: [[NSUUID UUID] UUIDString])
}];

if (self.centralManager.state == CBCentralManagerStatePoweredOn) {
    static NSString * const UID = @"7C13BAA0-A5D4-4624-9397-15BF67161B1C"; // generated with `$ uuidgen`
    NSArray *services = @[[CBUUID UUIDWithString:UID]];
    NSDictionary *scanOptions = @{CBCentralManagerScanOptionAllowDuplicatesKey: @YES};
    [self.centralManager scanForPeripheralsWithServices:services options:scanOptions];
}
```

## 参考链接

- [NSHipster: Launch Options](http://nshipster.com/launch-options/)
