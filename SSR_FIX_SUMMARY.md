# SSR Fix Summary

## Issue
The Layout component was throwing a "window is not defined" error during server-side rendering (SSR) in the Next.js application.

## Root Cause
The component was directly accessing `window.location.pathname` in the render method (line 79), which is not available during SSR.

## Solution
1. Added a `pathname` state variable initialized with '/'
2. Added a `useEffect` hook to set the pathname only on the client side:
   ```typescript
   useEffect(() => {
     // Set pathname on client side
     if (typeof window !== 'undefined') {
       setPathname(window.location.pathname);
     }
   }, []);
   ```
3. Updated the className logic to use the `pathname` state instead of directly accessing `window.location.pathname`

## Result
- The SSR error is now fixed
- The active link highlighting works correctly after the component mounts on the client
- Both Next.js and Vite apps are running successfully
- The applications maintain all functionality while being SSR-compatible