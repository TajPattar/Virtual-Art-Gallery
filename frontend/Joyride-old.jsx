import React, { useState, useEffect } from 'react';

export default function JoyrideDemo() {
    const [currentStep, setCurrentStep] = useState(0);
    const [isActive, setIsActive] = useState(false);
    const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });

    const steps = [
        {
            target: '#edit-profile-button',
            content: 'Click here to edit your profile settings.',
            placement: 'bottom'
        },
        {
            target: '#card1',
            content: 'This is your first card with important information.',
            placement: 'right'
        },
        {
            target: '#card2',
            content: 'Here you can find additional features.',
            placement: 'bottom'
        },
        {
            target: '#card3',
            content: 'This card contains more tools and options.',
            placement: 'left'
        }
    ];

    // Calculate tooltip position based on target element
    const calculateTooltipPosition = (targetSelector, placement) => {
        const element = document.querySelector(targetSelector);
        if (!element) return { top: 0, left: 0 };

        const rect = element.getBoundingClientRect();
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

        let top = rect.top + scrollTop;
        let left = rect.left + scrollLeft;

        switch (placement) {
            case 'bottom':
                top += rect.height + 10;
                left += rect.width / 2;
                break;
            case 'top':
                top -= 10;
                left += rect.width / 2;
                break;
            case 'right':
                top += rect.height / 2;
                left += rect.width + 10;
                break;
            case 'left':
                top += rect.height / 2;
                left -= 10;
                break;
            default:
                top += rect.height + 10;
                left += rect.width / 2;
        }

        return { top, left };
    };

    // Update tooltip position when step changes
    useEffect(() => {
        if (isActive && steps[currentStep]) {
            const position = calculateTooltipPosition(
                steps[currentStep].target,
                steps[currentStep].placement
            );
            setTooltipPosition(position);
        }
    }, [currentStep, isActive]);

    // Start the tour
    const startTour = () => {
        setCurrentStep(0);
        setIsActive(true);
    };

    // Next step
    const nextStep = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            setIsActive(false);
        }
    };

    // Previous step
    const prevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    // Skip tour
    const skipTour = () => {
        setIsActive(false);
    };

    // Get current target element for highlighting
    const getCurrentTargetElement = () => {
        if (!isActive || !steps[currentStep]) return null;
        return document.querySelector(steps[currentStep].target);
    };

    // Start tour on mount
    useEffect(() => {
        const timer = setTimeout(() => {
            startTour();
        }, 500);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', position: 'relative' }}>
            <h1 style={{ marginBottom: '20px' }}>
                Welcome to the Custom Tour Demo!
            </h1>
            
            <div style={{ marginBottom: '20px' }}>
                <button 
                    id="edit-profile-button"
                    style={{
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: '2px solid transparent',
                        padding: '8px 16px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        position: 'relative',
                        zIndex: isActive && steps[currentStep]?.target === '#edit-profile-button' ? 1001 : 1,
                        boxShadow: isActive && steps[currentStep]?.target === '#edit-profile-button' 
                            ? '0 0 0 4px rgba(0, 123, 255, 0.25), 0 0 0 8px rgba(0, 123, 255, 0.15)' 
                            : 'none'
                    }}
                >
                    Edit Profile
                </button>
            </div>

            <div style={{ 
                border: '1px solid #ddd', 
                borderRadius: '8px', 
                padding: '20px',
                backgroundColor: '#f8f9fa'
            }}>
                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                    gap: '20px' 
                }}>
                    {[1, 2, 3, 4, 5, 6].map(num => (
                        <div 
                            key={num}
                            id={`card${num}`}
                            style={{ 
                                border: '1px solid #ddd', 
                                borderRadius: '8px', 
                                padding: '20px',
                                backgroundColor: 'white',
                                boxShadow: isActive && steps[currentStep]?.target === `#card${num}`
                                    ? '0 0 0 4px rgba(0, 123, 255, 0.25), 0 0 0 8px rgba(0, 123, 255, 0.15)'
                                    : '0 2px 4px rgba(0,0,0,0.1)',
                                position: 'relative',
                                zIndex: isActive && steps[currentStep]?.target === `#card${num}` ? 1001 : 1,
                                transition: 'all 0.3s ease'
                            }}
                        >
                            <h5 style={{ margin: '0 0 10px 0', fontSize: '18px' }}>Card {num}</h5>
                            <p style={{ margin: 0, color: '#666' }}>Some content here</p>
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ marginTop: '20px' }}>
                <button 
                    onClick={startTour}
                    style={{
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '14px'
                    }}
                >
                    Restart Tour
                </button>
            </div>

            {/* Backdrop overlay */}
            {isActive && (
                <div 
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        zIndex: 1000,
                        pointerEvents: 'none'
                    }}
                />
            )}

            {/* Tooltip */}
            {isActive && steps[currentStep] && (
                <div
                    style={{
                        position: 'absolute',
                        top: `${tooltipPosition.top}px`,
                        left: `${tooltipPosition.left}px`,
                        transform: steps[currentStep].placement === 'left' 
                            ? 'translate(-100%, -50%)'
                            : steps[currentStep].placement === 'right'
                            ? 'translate(0, -50%)'
                            : steps[currentStep].placement === 'top'
                            ? 'translate(-50%, -100%)'
                            : 'translate(-50%, 0)',
                        backgroundColor: 'white',
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        padding: '16px',
                        minWidth: '200px',
                        maxWidth: '300px',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                        zIndex: 1002,
                        fontSize: '14px',
                        lineHeight: '1.4'
                    }}
                >
                    {/* Arrow */}
                    <div
                        style={{
                            position: 'absolute',
                            width: 0,
                            height: 0,
                            borderStyle: 'solid',
                            ...(steps[currentStep].placement === 'bottom' && {
                                top: '-6px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                borderWidth: '0 6px 6px 6px',
                                borderColor: 'transparent transparent white transparent'
                            }),
                            ...(steps[currentStep].placement === 'top' && {
                                bottom: '-6px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                borderWidth: '6px 6px 0 6px',
                                borderColor: 'white transparent transparent transparent'
                            }),
                            ...(steps[currentStep].placement === 'right' && {
                                left: '-6px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                borderWidth: '6px 6px 6px 0',
                                borderColor: 'transparent white transparent transparent'
                            }),
                            ...(steps[currentStep].placement === 'left' && {
                                right: '-6px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                borderWidth: '6px 0 6px 6px',
                                borderColor: 'transparent transparent transparent white'
                            })
                        }}
                    />

                    {/* Content */}
                    <div style={{ marginBottom: '16px' }}>
                        {steps[currentStep].content}
                    </div>

                    {/* Progress */}
                    <div style={{ 
                        fontSize: '12px', 
                        color: '#666', 
                        marginBottom: '12px',
                        textAlign: 'center'
                    }}>
                        {currentStep + 1} of {steps.length}
                    </div>

                    {/* Controls */}
                    <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <button
                            onClick={skipTour}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: '#666',
                                cursor: 'pointer',
                                fontSize: '12px',
                                textDecoration: 'underline'
                            }}
                        >
                            Skip
                        </button>
                        
                        <div style={{ display: 'flex', gap: '8px' }}>
                            {currentStep > 0 && (
                                <button
                                    onClick={prevStep}
                                    style={{
                                        backgroundColor: '#6c757d',
                                        color: 'white',
                                        border: 'none',
                                        padding: '6px 12px',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        fontSize: '12px'
                                    }}
                                >
                                    Back
                                </button>
                            )}
                            
                            <button
                                onClick={nextStep}
                                style={{
                                    backgroundColor: '#007bff',
                                    color: 'white',
                                    border: 'none',
                                    padding: '6px 12px',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '12px'
                                }}
                            >
                                {currentStep === steps.length - 1 ? 'Finish' : 'Next'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}