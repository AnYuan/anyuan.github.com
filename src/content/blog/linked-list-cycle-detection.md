---
title: "链表判断是否有环与判断环入口"
date: 2013-03-10T07:51:00Z
description: "记录单链表判环与环入口定位算法的英文原题描述，以及基于快慢指针的经典解题思路。"
category: "技术"
tags: ["算法"]
legacyPath: "/2013/03/10/链表判断是否有环与判断环入口/"
draft: false
---

> **Detect cycle in a linked list.** A singly-linked data structure is a data structure made up of nodes where each node has a pointer to the next node (or a pointer to null). Suppose that you have a pointer to the first node of a singly-linked list data structure:
>
> - Determine whether a singly-linked data structure contains a cycle. You may use only two pointers into the list (and no other variables). The running time of your algorithm should be linear in the number of nodes in the data structure.
> - If a singly-linked data structure contains a cycle, determine the first node that participates in the cycle. You may use only a constant number of pointers into the list (and no other variables). The running time of your algorithm should be linear in the number of nodes in the data structure.
>
> You may not modify the structure of the linked list.

## 解题思路

1. **判断有没有环**：在链表头同时放置一个“慢”指针（一次走一步）和一个“快”指针（一次走两步），随后同步向后移动，判断能否相遇。
2. **判断环入口**：当两指针相遇时，“快”指针比“慢”指针多走了环长的整数倍。此时在相遇位置和链表头同时各放置一个“慢”指针（一次走一步），两个“慢”指针再次相遇的位置就是环入口。
