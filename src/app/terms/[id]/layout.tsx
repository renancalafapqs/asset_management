
interface TermLayoutProps {
    children: React.ReactNode;
}

const TermLayout = ({ children }: TermLayoutProps) => {
    return (
        <div className="bg-white">
            <div className="container mx-auto">
                {children}
            </div>
        </div>
    )
}

export default TermLayout;
