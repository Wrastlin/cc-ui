"use client";

import { createContext } from "react";

/**
 * Opens the HubFrame's menu sheet. AppBar draws its menu button from it where the rail does not fit, so the menu is at
 * the top of the screen like every other page in the suite, not in a pill floating over the list (Aaron 11/19: "You
 * can't do bottom buttons or interaction like this"; 10/21: "something at the top and something at the bottom").
 */
export const HubMenuContext = createContext<(() => void) | null>(null);
