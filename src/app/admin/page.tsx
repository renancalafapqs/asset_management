import { redirect } from 'next/navigation';

const HomePage = async () => {
    redirect('admin/dashboard');
}


export default HomePage;