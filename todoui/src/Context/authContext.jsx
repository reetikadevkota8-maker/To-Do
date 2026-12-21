import {createContext, useState} from 'react';
import {useNavigate} from 'react-router-dom';

// The context is shared with consumers; it is intentionally exported alongside the provider.
// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

export const AuthProvider = ({children}) => {
    const [token, setToken] = useState(() => localStorage.getItem('token'));
    const navigate = useNavigate(); 

    const login = (authToken) => {
        setToken(authToken);
        localStorage.setItem('token', authToken);
        navigate('/dashboard'); 
    };

    const logout = () => {
        setToken(null);
        localStorage.removeItem('token');
        navigate('/login'); 
    };

    return (
        <AuthContext.Provider value={{token, login, logout}}>
            {children}
        </AuthContext.Provider>
    );
};