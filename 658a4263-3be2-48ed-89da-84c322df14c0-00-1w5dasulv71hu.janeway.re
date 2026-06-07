react-dom_client.js?v=f0576b5d:20103 Download the React DevTools for a better development experience: https://react.dev/link/react-devtools
index.js:42 Target website not loaded
App.tsx:3033 TypeError: Cannot read properties of undefined (reading 'forEach')
    at SovereignAuditor.tsx:131:23
    at Array.map (<anonymous>)
    at SovereignAuditor.tsx:125:30
    at mountMemo (react-dom_client.js?v=f0576b5d:6527:25)
    at Object.useMemo (react-dom_client.js?v=f0576b5d:18709:20)
    at exports.useMemo (chunk-RLW5B4PG.js?v=f0576b5d:947:36)
    at SovereignAuditor (SovereignAuditor.tsx:122:25)
    at Object.react_stack_bottom_frame (react-dom_client.js?v=f0576b5d:18509:20)
    at renderWithHooks (react-dom_client.js?v=f0576b5d:5654:24)
    at updateFunctionComponent (react-dom_client.js?v=f0576b5d:7475:21)

The above error occurred in the <SovereignAuditor> component.

React will try to recreate this component tree from scratch using the error boundary you provided, ErrorBoundary.

defaultOnCaughtError @ react-dom_client.js?v=f0576b5d:7001
logCaughtError @ react-dom_client.js?v=f0576b5d:7033
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
inst.componentDidCatch.update.callback @ react-dom_client.js?v=f0576b5d:7078
callCallback @ react-dom_client.js?v=f0576b5d:5491
commitCallbacks @ react-dom_client.js?v=f0576b5d:5503
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
commitClassCallbacks @ react-dom_client.js?v=f0576b5d:9490
reappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10894
recursivelyTraverseReappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10986
reappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10901
recursivelyTraverseReappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10986
reappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10901
recursivelyTraverseReappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10986
reappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10901
recursivelyTraverseReappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10986
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10058
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10044
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9903
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10074
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9963
flushLayoutEffects @ react-dom_client.js?v=f0576b5d:12924
commitRoot @ react-dom_client.js?v=f0576b5d:12803
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<...>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
$RefreshSig$ @ App.tsx:3033
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<App>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
(anonymous) @ main.tsx:37
ErrorBoundary.tsx:29 [CAEOS ErrorBoundary] Component crashed: SovereignAuditor TypeError: Cannot read properties of undefined (reading 'forEach')
    at SovereignAuditor.tsx:131:23
    at Array.map (<anonymous>)
    at SovereignAuditor.tsx:125:30
    at mountMemo (react-dom_client.js?v=f0576b5d:6527:25)
    at Object.useMemo (react-dom_client.js?v=f0576b5d:18709:20)
    at exports.useMemo (chunk-RLW5B4PG.js?v=f0576b5d:947:36)
    at SovereignAuditor (SovereignAuditor.tsx:122:25)
    at Object.react_stack_bottom_frame (react-dom_client.js?v=f0576b5d:18509:20)
    at renderWithHooks (react-dom_client.js?v=f0576b5d:5654:24)
    at updateFunctionComponent (react-dom_client.js?v=f0576b5d:7475:21) {componentStack: '\n    at SovereignAuditor (https://658a4263-3be2-48…dasulv71hu.janeway.replit.dev/src/App.tsx:105:41)'}
(anonymous) @ ErrorBoundary.tsx:29
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18547
inst.componentDidCatch.update.callback @ react-dom_client.js?v=f0576b5d:7086
callCallback @ react-dom_client.js?v=f0576b5d:5491
commitCallbacks @ react-dom_client.js?v=f0576b5d:5503
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
commitClassCallbacks @ react-dom_client.js?v=f0576b5d:9490
reappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10894
recursivelyTraverseReappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10986
reappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10901
recursivelyTraverseReappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10986
reappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10901
recursivelyTraverseReappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10986
reappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10901
recursivelyTraverseReappearLayoutEffects @ react-dom_client.js?v=f0576b5d:10986
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10058
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10044
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9903
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10074
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9963
flushLayoutEffects @ react-dom_client.js?v=f0576b5d:12924
commitRoot @ react-dom_client.js?v=f0576b5d:12803
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<ErrorBoundary>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
$RefreshSig$ @ App.tsx:3032
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<App>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
(anonymous) @ main.tsx:37
App.tsx:3340 TypeError: Cannot read properties of undefined (reading 'forEach')
    at getGraphData (ArchitectureGraph.tsx:109:23)
    at ArchitectureGraph.tsx:210:30
    at Object.react_stack_bottom_frame (react-dom_client.js?v=f0576b5d:18567:20)
    at runWithFiberInDEV (react-dom_client.js?v=f0576b5d:997:72)
    at commitHookEffectListMount (react-dom_client.js?v=f0576b5d:9411:163)
    at commitHookPassiveMountEffects (react-dom_client.js?v=f0576b5d:9465:60)
    at commitPassiveMountOnFiber (react-dom_client.js?v=f0576b5d:11040:29)
    at recursivelyTraversePassiveMountEffects (react-dom_client.js?v=f0576b5d:11010:13)
    at commitPassiveMountOnFiber (react-dom_client.js?v=f0576b5d:11055:13)
    at recursivelyTraversePassiveMountEffects (react-dom_client.js?v=f0576b5d:11010:13)

The above error occurred in the <ArchitectureGraph> component.

React will try to recreate this component tree from scratch using the error boundary you provided, ErrorBoundary.

defaultOnCaughtError @ react-dom_client.js?v=f0576b5d:7001
logCaughtError @ react-dom_client.js?v=f0576b5d:7033
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
inst.componentDidCatch.update.callback @ react-dom_client.js?v=f0576b5d:7078
callCallback @ react-dom_client.js?v=f0576b5d:5491
commitCallbacks @ react-dom_client.js?v=f0576b5d:5503
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
commitClassCallbacks @ react-dom_client.js?v=f0576b5d:9490
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9958
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10066
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10044
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9903
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10074
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9963
flushLayoutEffects @ react-dom_client.js?v=f0576b5d:12924
commitRoot @ react-dom_client.js?v=f0576b5d:12803
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performSyncWorkOnRoot @ react-dom_client.js?v=f0576b5d:13517
flushSyncWorkAcrossRoots_impl @ react-dom_client.js?v=f0576b5d:13414
flushSpawnedWork @ react-dom_client.js?v=f0576b5d:13067
commitRoot @ react-dom_client.js?v=f0576b5d:12804
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<...>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
$RefreshSig$ @ App.tsx:3340
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
ErrorBoundary.tsx:29 [CAEOS ErrorBoundary] Component crashed: ArchitectureGraph TypeError: Cannot read properties of undefined (reading 'forEach')
    at getGraphData (ArchitectureGraph.tsx:109:23)
    at ArchitectureGraph.tsx:210:30
    at Object.react_stack_bottom_frame (react-dom_client.js?v=f0576b5d:18567:20)
    at runWithFiberInDEV (react-dom_client.js?v=f0576b5d:997:72)
    at commitHookEffectListMount (react-dom_client.js?v=f0576b5d:9411:163)
    at commitHookPassiveMountEffects (react-dom_client.js?v=f0576b5d:9465:60)
    at commitPassiveMountOnFiber (react-dom_client.js?v=f0576b5d:11040:29)
    at recursivelyTraversePassiveMountEffects (react-dom_client.js?v=f0576b5d:11010:13)
    at commitPassiveMountOnFiber (react-dom_client.js?v=f0576b5d:11055:13)
    at recursivelyTraversePassiveMountEffects (react-dom_client.js?v=f0576b5d:11010:13) {componentStack: '\n    at ArchitectureGraph (https://658a4263-3be2-4…dasulv71hu.janeway.replit.dev/src/App.tsx:105:41)'}
(anonymous) @ ErrorBoundary.tsx:29
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18547
inst.componentDidCatch.update.callback @ react-dom_client.js?v=f0576b5d:7086
callCallback @ react-dom_client.js?v=f0576b5d:5491
commitCallbacks @ react-dom_client.js?v=f0576b5d:5503
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
commitClassCallbacks @ react-dom_client.js?v=f0576b5d:9490
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9958
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10066
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10044
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9903
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10074
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9963
flushLayoutEffects @ react-dom_client.js?v=f0576b5d:12924
commitRoot @ react-dom_client.js?v=f0576b5d:12803
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performSyncWorkOnRoot @ react-dom_client.js?v=f0576b5d:13517
flushSyncWorkAcrossRoots_impl @ react-dom_client.js?v=f0576b5d:13414
flushSpawnedWork @ react-dom_client.js?v=f0576b5d:13067
commitRoot @ react-dom_client.js?v=f0576b5d:12804
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<ErrorBoundary>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
$RefreshSig$ @ App.tsx:3339
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
App.tsx:3340 TypeError: Cannot read properties of undefined (reading 'forEach')
    at getGraphData (ArchitectureGraph.tsx:109:23)
    at ArchitectureGraph.tsx:210:30
    at Object.react_stack_bottom_frame (react-dom_client.js?v=f0576b5d:18567:20)
    at runWithFiberInDEV (react-dom_client.js?v=f0576b5d:997:72)
    at commitHookEffectListMount (react-dom_client.js?v=f0576b5d:9411:163)
    at commitHookPassiveMountEffects (react-dom_client.js?v=f0576b5d:9465:60)
    at reconnectPassiveEffects (react-dom_client.js?v=f0576b5d:11273:13)
    at recursivelyTraverseReconnectPassiveEffects (react-dom_client.js?v=f0576b5d:11240:11)
    at reconnectPassiveEffects (react-dom_client.js?v=f0576b5d:11317:13)
    at recursivelyTraverseReconnectPassiveEffects (react-dom_client.js?v=f0576b5d:11240:11)

The above error occurred in the <ArchitectureGraph> component.

React will try to recreate this component tree from scratch using the error boundary you provided, ErrorBoundary.

defaultOnCaughtError @ react-dom_client.js?v=f0576b5d:7001
logCaughtError @ react-dom_client.js?v=f0576b5d:7033
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
inst.componentDidCatch.update.callback @ react-dom_client.js?v=f0576b5d:7078
callCallback @ react-dom_client.js?v=f0576b5d:5491
commitCallbacks @ react-dom_client.js?v=f0576b5d:5503
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
commitClassCallbacks @ react-dom_client.js?v=f0576b5d:9490
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9958
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10066
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10044
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9903
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10074
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9963
flushLayoutEffects @ react-dom_client.js?v=f0576b5d:12924
commitRoot @ react-dom_client.js?v=f0576b5d:12803
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performSyncWorkOnRoot @ react-dom_client.js?v=f0576b5d:13517
flushSyncWorkAcrossRoots_impl @ react-dom_client.js?v=f0576b5d:13414
flushSpawnedWork @ react-dom_client.js?v=f0576b5d:13067
commitRoot @ react-dom_client.js?v=f0576b5d:12804
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<...>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
$RefreshSig$ @ App.tsx:3340
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
ErrorBoundary.tsx:29 [CAEOS ErrorBoundary] Component crashed: ArchitectureGraph TypeError: Cannot read properties of undefined (reading 'forEach')
    at getGraphData (ArchitectureGraph.tsx:109:23)
    at ArchitectureGraph.tsx:210:30
    at Object.react_stack_bottom_frame (react-dom_client.js?v=f0576b5d:18567:20)
    at runWithFiberInDEV (react-dom_client.js?v=f0576b5d:997:72)
    at commitHookEffectListMount (react-dom_client.js?v=f0576b5d:9411:163)
    at commitHookPassiveMountEffects (react-dom_client.js?v=f0576b5d:9465:60)
    at reconnectPassiveEffects (react-dom_client.js?v=f0576b5d:11273:13)
    at recursivelyTraverseReconnectPassiveEffects (react-dom_client.js?v=f0576b5d:11240:11)
    at reconnectPassiveEffects (react-dom_client.js?v=f0576b5d:11317:13)
    at recursivelyTraverseReconnectPassiveEffects (react-dom_client.js?v=f0576b5d:11240:11) {componentStack: '\n    at ArchitectureGraph (https://658a4263-3be2-4…dasulv71hu.janeway.replit.dev/src/App.tsx:105:41)'}
(anonymous) @ ErrorBoundary.tsx:29
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18547
inst.componentDidCatch.update.callback @ react-dom_client.js?v=f0576b5d:7086
callCallback @ react-dom_client.js?v=f0576b5d:5491
commitCallbacks @ react-dom_client.js?v=f0576b5d:5503
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
commitClassCallbacks @ react-dom_client.js?v=f0576b5d:9490
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9958
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10066
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10044
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9903
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10074
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9963
flushLayoutEffects @ react-dom_client.js?v=f0576b5d:12924
commitRoot @ react-dom_client.js?v=f0576b5d:12803
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performSyncWorkOnRoot @ react-dom_client.js?v=f0576b5d:13517
flushSyncWorkAcrossRoots_impl @ react-dom_client.js?v=f0576b5d:13414
flushSpawnedWork @ react-dom_client.js?v=f0576b5d:13067
commitRoot @ react-dom_client.js?v=f0576b5d:12804
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<ErrorBoundary>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
$RefreshSig$ @ App.tsx:3339
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
HealthScoreWidget.tsx:58 Error: <path> attribute d: Expected number, "…49.4 49.4 0 0 1 NaN NaN".
setValueForAttribute @ react-dom_client.js?v=f0576b5d:1452
setProp @ react-dom_client.js?v=f0576b5d:14495
setInitialProperties @ react-dom_client.js?v=f0576b5d:14784
completeWork @ react-dom_client.js?v=f0576b5d:9077
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
completeUnitOfWork @ react-dom_client.js?v=f0576b5d:12669
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12575
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<path>
exports.createElement @ chunk-RLW5B4PG.js?v=f0576b5d:793
useRender @ framer-motion.js?v=f0576b5d:8822
MotionDOMComponent @ framer-motion.js?v=f0576b5d:9067
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateForwardRef @ react-dom_client.js?v=f0576b5d:7198
beginWork @ react-dom_client.js?v=f0576b5d:8735
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<ForwardRef(motion.path)>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
GaugeArc @ HealthScoreWidget.tsx:58
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<GaugeArc>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
(anonymous) @ HealthScoreWidget.tsx:254
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<...>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
$RefreshSig$ @ App.tsx:2922
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
HealthScoreWidget.tsx:69 Received NaN for the `children` attribute. If this is expected, cast the value to a string.
validateProperty @ react-dom_client.js?v=f0576b5d:2391
warnUnknownProperties @ react-dom_client.js?v=f0576b5d:2541
validatePropertiesInDevelopment @ react-dom_client.js?v=f0576b5d:14129
setInitialProperties @ react-dom_client.js?v=f0576b5d:14554
completeWork @ react-dom_client.js?v=f0576b5d:9077
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
completeUnitOfWork @ react-dom_client.js?v=f0576b5d:12669
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12575
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<text>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
GaugeArc @ HealthScoreWidget.tsx:69
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<GaugeArc>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
(anonymous) @ HealthScoreWidget.tsx:254
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<...>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
$RefreshSig$ @ App.tsx:2922
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
HealthScoreWidget.tsx:96 Error: <polyline> attribute points: Expected number, "2,NaN 27.333333333…".
setValueForAttribute @ react-dom_client.js?v=f0576b5d:1452
setProp @ react-dom_client.js?v=f0576b5d:14495
setInitialProperties @ react-dom_client.js?v=f0576b5d:14784
completeWork @ react-dom_client.js?v=f0576b5d:9077
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
completeUnitOfWork @ react-dom_client.js?v=f0576b5d:12669
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12575
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<polyline>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
MiniSparkline @ HealthScoreWidget.tsx:96
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<MiniSparkline>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
(anonymous) @ HealthScoreWidget.tsx:255
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<...>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
$RefreshSig$ @ App.tsx:2922
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
HealthScoreWidget.tsx:100 Received NaN for the `cy` attribute. If this is expected, cast the value to a string.
validateProperty @ react-dom_client.js?v=f0576b5d:2391
warnUnknownProperties @ react-dom_client.js?v=f0576b5d:2541
validatePropertiesInDevelopment @ react-dom_client.js?v=f0576b5d:14129
setInitialProperties @ react-dom_client.js?v=f0576b5d:14554
completeWork @ react-dom_client.js?v=f0576b5d:9077
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
completeUnitOfWork @ react-dom_client.js?v=f0576b5d:12669
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12575
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<circle>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
(anonymous) @ HealthScoreWidget.tsx:100
MiniSparkline @ HealthScoreWidget.tsx:97
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<MiniSparkline>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
(anonymous) @ HealthScoreWidget.tsx:255
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<...>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
$RefreshSig$ @ App.tsx:2922
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
Error: <circle> attribute cy: Expected length, "NaN".
Error: <circle> attribute cy: Expected length, "NaN".
Error: <circle> attribute cy: Expected length, "NaN".
Error: <circle> attribute cy: Expected length, "NaN".
Error: <circle> attribute cy: Expected length, "NaN".
Error: <circle> attribute cy: Expected length, "NaN".
Error: <circle> attribute cy: Expected length, "NaN".
Error: <circle> attribute cy: Expected length, "NaN".
Error: <circle> attribute cy: Expected length, "NaN".
Error: <circle> attribute cy: Expected length, "NaN".
Error: <circle> attribute cy: Expected length, "NaN".
Error: <circle> attribute cy: Expected length, "NaN".
HealthScoreWidget.tsx:58 Error: <path> attribute d: Expected number, "…49.4 49.4 0 0 1 NaN NaN".
setValueForAttribute @ react-dom_client.js?v=f0576b5d:1452
setProp @ react-dom_client.js?v=f0576b5d:14495
setInitialProperties @ react-dom_client.js?v=f0576b5d:14784
completeWork @ react-dom_client.js?v=f0576b5d:9077
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
completeUnitOfWork @ react-dom_client.js?v=f0576b5d:12669
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12575
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<path>
exports.createElement @ chunk-RLW5B4PG.js?v=f0576b5d:793
useRender @ framer-motion.js?v=f0576b5d:8822
MotionDOMComponent @ framer-motion.js?v=f0576b5d:9067
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateForwardRef @ react-dom_client.js?v=f0576b5d:7198
beginWork @ react-dom_client.js?v=f0576b5d:8735
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<ForwardRef(motion.path)>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
GaugeArc @ HealthScoreWidget.tsx:58
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<GaugeArc>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
(anonymous) @ HealthScoreWidget.tsx:254
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
HealthScoreWidget.tsx:96 Error: <polyline> attribute points: Expected number, "2,NaN 27.333333333…".
setValueForAttribute @ react-dom_client.js?v=f0576b5d:1452
setProp @ react-dom_client.js?v=f0576b5d:14495
setInitialProperties @ react-dom_client.js?v=f0576b5d:14784
completeWork @ react-dom_client.js?v=f0576b5d:9077
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
completeUnitOfWork @ react-dom_client.js?v=f0576b5d:12669
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12575
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<polyline>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
MiniSparkline @ HealthScoreWidget.tsx:96
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
<MiniSparkline>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=f0576b5d:247
(anonymous) @ HealthScoreWidget.tsx:255
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18509
renderWithHooksAgain @ react-dom_client.js?v=f0576b5d:5729
renderWithHooks @ react-dom_client.js?v=f0576b5d:5665
updateFunctionComponent @ react-dom_client.js?v=f0576b5d:7475
beginWork @ react-dom_client.js?v=f0576b5d:8525
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
performUnitOfWork @ react-dom_client.js?v=f0576b5d:12561
workLoopSync @ react-dom_client.js?v=f0576b5d:12424
renderRootSync @ react-dom_client.js?v=f0576b5d:12408
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11766
performWorkOnRootViaSchedulerTask @ react-dom_client.js?v=f0576b5d:13505
performWorkUntilDeadline @ react-dom_client.js?v=f0576b5d:36
react-dom_client.js?v=f0576b5d:7001 TypeError: Cannot read properties of undefined (reading 'forEach')
    at SovereignAuditor.tsx:131:23
    at Array.map (<anonymous>)
    at SovereignAuditor.tsx:125:30
    at mountMemo (react-dom_client.js?v=f0576b5d:6527:25)
    at Object.useMemo (react-dom_client.js?v=f0576b5d:18709:20)
    at exports.useMemo (chunk-RLW5B4PG.js?v=f0576b5d:947:36)
    at SovereignAuditor (SovereignAuditor.tsx:122:25)
    at Object.react_stack_bottom_frame (react-dom_client.js?v=f0576b5d:18509:20)
    at renderWithHooks (react-dom_client.js?v=f0576b5d:5654:24)
    at updateFunctionComponent (react-dom_client.js?v=f0576b5d:7475:21)

The above error occurred in the <SovereignAuditor> component.

React will try to recreate this component tree from scratch using the error boundary you provided, ErrorBoundary.

defaultOnCaughtError @ react-dom_client.js?v=f0576b5d:7001
logCaughtError @ react-dom_client.js?v=f0576b5d:7033
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
inst.componentDidCatch.update.callback @ react-dom_client.js?v=f0576b5d:7078
callCallback @ react-dom_client.js?v=f0576b5d:5491
commitCallbacks @ react-dom_client.js?v=f0576b5d:5503
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
commitClassCallbacks @ react-dom_client.js?v=f0576b5d:9490
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9958
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10066
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10044
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9903
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10074
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9963
flushLayoutEffects @ react-dom_client.js?v=f0576b5d:12924
commitRoot @ react-dom_client.js?v=f0576b5d:12803
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performSyncWorkOnRoot @ react-dom_client.js?v=f0576b5d:13517
flushSyncWorkAcrossRoots_impl @ react-dom_client.js?v=f0576b5d:13414
processRootScheduleInMicrotask @ react-dom_client.js?v=f0576b5d:13437
(anonymous) @ react-dom_client.js?v=f0576b5d:13531
ErrorBoundary.tsx:29 [CAEOS ErrorBoundary] Component crashed: SovereignAuditor TypeError: Cannot read properties of undefined (reading 'forEach')
    at SovereignAuditor.tsx:131:23
    at Array.map (<anonymous>)
    at SovereignAuditor.tsx:125:30
    at mountMemo (react-dom_client.js?v=f0576b5d:6527:25)
    at Object.useMemo (react-dom_client.js?v=f0576b5d:18709:20)
    at exports.useMemo (chunk-RLW5B4PG.js?v=f0576b5d:947:36)
    at SovereignAuditor (SovereignAuditor.tsx:122:25)
    at Object.react_stack_bottom_frame (react-dom_client.js?v=f0576b5d:18509:20)
    at renderWithHooks (react-dom_client.js?v=f0576b5d:5654:24)
    at updateFunctionComponent (react-dom_client.js?v=f0576b5d:7475:21) {componentStack: '\n    at SovereignAuditor (https://658a4263-3be2-48…dasulv71hu.janeway.replit.dev/src/App.tsx:105:41)'}
(anonymous) @ ErrorBoundary.tsx:29
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18547
inst.componentDidCatch.update.callback @ react-dom_client.js?v=f0576b5d:7086
callCallback @ react-dom_client.js?v=f0576b5d:5491
commitCallbacks @ react-dom_client.js?v=f0576b5d:5503
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
commitClassCallbacks @ react-dom_client.js?v=f0576b5d:9490
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9958
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10066
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10044
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9903
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10074
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9963
flushLayoutEffects @ react-dom_client.js?v=f0576b5d:12924
commitRoot @ react-dom_client.js?v=f0576b5d:12803
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performSyncWorkOnRoot @ react-dom_client.js?v=f0576b5d:13517
flushSyncWorkAcrossRoots_impl @ react-dom_client.js?v=f0576b5d:13414
processRootScheduleInMicrotask @ react-dom_client.js?v=f0576b5d:13437
(anonymous) @ react-dom_client.js?v=f0576b5d:13531
react-dom_client.js?v=f0576b5d:7001 TypeError: Cannot read properties of undefined (reading 'forEach')
    at getGraphData (ArchitectureGraph.tsx:109:23)
    at ArchitectureGraph.tsx:210:30
    at Object.react_stack_bottom_frame (react-dom_client.js?v=f0576b5d:18567:20)
    at runWithFiberInDEV (react-dom_client.js?v=f0576b5d:997:72)
    at commitHookEffectListMount (react-dom_client.js?v=f0576b5d:9411:163)
    at commitHookPassiveMountEffects (react-dom_client.js?v=f0576b5d:9465:60)
    at commitPassiveMountOnFiber (react-dom_client.js?v=f0576b5d:11040:29)
    at recursivelyTraversePassiveMountEffects (react-dom_client.js?v=f0576b5d:11010:13)
    at commitPassiveMountOnFiber (react-dom_client.js?v=f0576b5d:11055:13)
    at recursivelyTraversePassiveMountEffects (react-dom_client.js?v=f0576b5d:11010:13)

The above error occurred in the <ArchitectureGraph> component.

React will try to recreate this component tree from scratch using the error boundary you provided, ErrorBoundary.

defaultOnCaughtError @ react-dom_client.js?v=f0576b5d:7001
logCaughtError @ react-dom_client.js?v=f0576b5d:7033
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
inst.componentDidCatch.update.callback @ react-dom_client.js?v=f0576b5d:7078
callCallback @ react-dom_client.js?v=f0576b5d:5491
commitCallbacks @ react-dom_client.js?v=f0576b5d:5503
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
commitClassCallbacks @ react-dom_client.js?v=f0576b5d:9490
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9958
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10066
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10044
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9903
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10074
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9963
flushLayoutEffects @ react-dom_client.js?v=f0576b5d:12924
commitRoot @ react-dom_client.js?v=f0576b5d:12803
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performSyncWorkOnRoot @ react-dom_client.js?v=f0576b5d:13517
flushSyncWorkAcrossRoots_impl @ react-dom_client.js?v=f0576b5d:13414
processRootScheduleInMicrotask @ react-dom_client.js?v=f0576b5d:13437
(anonymous) @ react-dom_client.js?v=f0576b5d:13531
ErrorBoundary.tsx:29 [CAEOS ErrorBoundary] Component crashed: ArchitectureGraph TypeError: Cannot read properties of undefined (reading 'forEach')
    at getGraphData (ArchitectureGraph.tsx:109:23)
    at ArchitectureGraph.tsx:210:30
    at Object.react_stack_bottom_frame (react-dom_client.js?v=f0576b5d:18567:20)
    at runWithFiberInDEV (react-dom_client.js?v=f0576b5d:997:72)
    at commitHookEffectListMount (react-dom_client.js?v=f0576b5d:9411:163)
    at commitHookPassiveMountEffects (react-dom_client.js?v=f0576b5d:9465:60)
    at commitPassiveMountOnFiber (react-dom_client.js?v=f0576b5d:11040:29)
    at recursivelyTraversePassiveMountEffects (react-dom_client.js?v=f0576b5d:11010:13)
    at commitPassiveMountOnFiber (react-dom_client.js?v=f0576b5d:11055:13)
    at recursivelyTraversePassiveMountEffects (react-dom_client.js?v=f0576b5d:11010:13) {componentStack: '\n    at ArchitectureGraph (https://658a4263-3be2-4…dasulv71hu.janeway.replit.dev/src/App.tsx:105:41)'}
(anonymous) @ ErrorBoundary.tsx:29
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18547
inst.componentDidCatch.update.callback @ react-dom_client.js?v=f0576b5d:7086
callCallback @ react-dom_client.js?v=f0576b5d:5491
commitCallbacks @ react-dom_client.js?v=f0576b5d:5503
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
commitClassCallbacks @ react-dom_client.js?v=f0576b5d:9490
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9958
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10066
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10044
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9903
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10074
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9963
flushLayoutEffects @ react-dom_client.js?v=f0576b5d:12924
commitRoot @ react-dom_client.js?v=f0576b5d:12803
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performSyncWorkOnRoot @ react-dom_client.js?v=f0576b5d:13517
flushSyncWorkAcrossRoots_impl @ react-dom_client.js?v=f0576b5d:13414
processRootScheduleInMicrotask @ react-dom_client.js?v=f0576b5d:13437
(anonymous) @ react-dom_client.js?v=f0576b5d:13531
react-dom_client.js?v=f0576b5d:7001 TypeError: Cannot read properties of undefined (reading 'forEach')
    at getGraphData (ArchitectureGraph.tsx:109:23)
    at ArchitectureGraph.tsx:210:30
    at Object.react_stack_bottom_frame (react-dom_client.js?v=f0576b5d:18567:20)
    at runWithFiberInDEV (react-dom_client.js?v=f0576b5d:997:72)
    at commitHookEffectListMount (react-dom_client.js?v=f0576b5d:9411:163)
    at commitHookPassiveMountEffects (react-dom_client.js?v=f0576b5d:9465:60)
    at reconnectPassiveEffects (react-dom_client.js?v=f0576b5d:11273:13)
    at doubleInvokeEffectsOnFiber (react-dom_client.js?v=f0576b5d:13339:135)
    at runWithFiberInDEV (react-dom_client.js?v=f0576b5d:997:72)
    at recursivelyTraverseAndDoubleInvokeEffectsInDEV (react-dom_client.js?v=f0576b5d:13312:78)

The above error occurred in the <ArchitectureGraph> component.

React will try to recreate this component tree from scratch using the error boundary you provided, ErrorBoundary.

defaultOnCaughtError @ react-dom_client.js?v=f0576b5d:7001
logCaughtError @ react-dom_client.js?v=f0576b5d:7033
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
inst.componentDidCatch.update.callback @ react-dom_client.js?v=f0576b5d:7078
callCallback @ react-dom_client.js?v=f0576b5d:5491
commitCallbacks @ react-dom_client.js?v=f0576b5d:5503
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
commitClassCallbacks @ react-dom_client.js?v=f0576b5d:9490
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9958
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10066
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10044
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9903
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10074
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9963
flushLayoutEffects @ react-dom_client.js?v=f0576b5d:12924
commitRoot @ react-dom_client.js?v=f0576b5d:12803
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performSyncWorkOnRoot @ react-dom_client.js?v=f0576b5d:13517
flushSyncWorkAcrossRoots_impl @ react-dom_client.js?v=f0576b5d:13414
processRootScheduleInMicrotask @ react-dom_client.js?v=f0576b5d:13437
(anonymous) @ react-dom_client.js?v=f0576b5d:13531
ErrorBoundary.tsx:29 [CAEOS ErrorBoundary] Component crashed: ArchitectureGraph TypeError: Cannot read properties of undefined (reading 'forEach')
    at getGraphData (ArchitectureGraph.tsx:109:23)
    at ArchitectureGraph.tsx:210:30
    at Object.react_stack_bottom_frame (react-dom_client.js?v=f0576b5d:18567:20)
    at runWithFiberInDEV (react-dom_client.js?v=f0576b5d:997:72)
    at commitHookEffectListMount (react-dom_client.js?v=f0576b5d:9411:163)
    at commitHookPassiveMountEffects (react-dom_client.js?v=f0576b5d:9465:60)
    at reconnectPassiveEffects (react-dom_client.js?v=f0576b5d:11273:13)
    at doubleInvokeEffectsOnFiber (react-dom_client.js?v=f0576b5d:13339:135)
    at runWithFiberInDEV (react-dom_client.js?v=f0576b5d:997:72)
    at recursivelyTraverseAndDoubleInvokeEffectsInDEV (react-dom_client.js?v=f0576b5d:13312:78) {componentStack: '\n    at ArchitectureGraph (https://658a4263-3be2-4…dasulv71hu.janeway.replit.dev/src/App.tsx:105:41)'}
(anonymous) @ ErrorBoundary.tsx:29
react_stack_bottom_frame @ react-dom_client.js?v=f0576b5d:18547
inst.componentDidCatch.update.callback @ react-dom_client.js?v=f0576b5d:7086
callCallback @ react-dom_client.js?v=f0576b5d:5491
commitCallbacks @ react-dom_client.js?v=f0576b5d:5503
runWithFiberInDEV @ react-dom_client.js?v=f0576b5d:997
commitClassCallbacks @ react-dom_client.js?v=f0576b5d:9490
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9958
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10066
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10044
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9992
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9903
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:10074
recursivelyTraverseLayoutEffects @ react-dom_client.js?v=f0576b5d:10792
commitLayoutEffectOnFiber @ react-dom_client.js?v=f0576b5d:9963
flushLayoutEffects @ react-dom_client.js?v=f0576b5d:12924
commitRoot @ react-dom_client.js?v=f0576b5d:12803
commitRootWhenReady @ react-dom_client.js?v=f0576b5d:12016
performWorkOnRoot @ react-dom_client.js?v=f0576b5d:11950
performSyncWorkOnRoot @ react-dom_client.js?v=f0576b5d:13517
flushSyncWorkAcrossRoots_impl @ react-dom_client.js?v=f0576b5d:13414
processRootScheduleInMicrotask @ react-dom_client.js?v=f0576b5d:13437
(anonymous) @ react-dom_client.js?v=f0576b5d:13531
client:802 WebSocket connection to 'wss://658a4263-3be2-48ed-89da-84c322df14c0-00-1w5dasulv71hu.janeway.replit.dev:24678/?token=qsHmAL3u4Igc' failed: 
(anonymous) @ client:802
connect @ client:437
connect @ client:811
connect @ client:290
connect @ client:383
(anonymous) @ client:908
client:841 [vite] failed to connect to websocket (Error: WebSocket closed without opened.). 
connect @ client:841
