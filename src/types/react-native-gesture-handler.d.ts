declare module "react-native-gesture-handler" {
    import * as React from "react";
    import { ViewProps } from "react-native";

    export const GestureHandlerRootView: React.ComponentType<ViewProps>;

    export interface SwipeableProps {
        children?: React.ReactNode;
        renderRightActions?: () => React.ReactNode;
        overshootRight?: boolean;
        onSwipeableOpen?: () => void;
    }

    export class Swipeable extends React.Component<SwipeableProps> { }
}
